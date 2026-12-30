browser.runtime.onInstalled.addListener(checkStoredSettingsStructure);

/*
- OSCAR blocks fetching the Daysheet with XHR. So instead, open the actual Daysheet pages, one at a time,
in a single inactive tab. contentscripts/SaveDaysheet.js scrapes each page and sends back the table.

Format of saveDaysheet in storage:
[{providerNum: String, daysheets: [{date: Date, table: array of array of String, fetchedAt: Date}]}]
*/

const PAGE_TIMEOUT_MS = 60 * 1000;
const RETRY_WAIT_MS = 30 * 60 * 1000;  // the schedule page reloads every few minutes. don't retry failures every time.
const MAX_CONSECUTIVE_TIMEOUTS = 3;

let isFetching = false;
let pendingPage = null;  // the Daysheet page we're waiting for: {providerNum, dateString, finish}
let saveQueue = Promise.resolve();  // saves run one at a time, so that they don't overwrite each other

browser.runtime.onMessage.addListener((message, sender) => {
	if (message.type == "scheduleLoaded"){
		fetchDueDaysheets(message.urlOrigin, sender.tab.windowId).catch(console.error);
	}
	else if (message.type == "daysheetLoaded"){
		handleDaysheetLoaded(message).catch(console.error);
	}
});


async function handleDaysheetLoaded({providerNum, dateString, table}){
	let isSaved = false;
	try {
		if (table != null){
			saveQueue = saveQueue.catch(() => {}).then(() => saveOneDaysheet(providerNum, dateString, table));
			await saveQueue;
			isSaved = true;
		}
	} finally {
		if (pendingPage != null && pendingPage.providerNum == providerNum && pendingPage.dateString == dateString){
			pendingPage.finish(isSaved ? "saved" : "failed");
		}
	}
}


async function fetchDueDaysheets(urlOrigin, windowId){
	if (isFetching){
		return;
	}
	isFetching = true;
	let tabId = null;
	let isTabClosed = false;
	const onTabRemoved = (removedTabId) => {
		if (removedTabId === tabId){
			isTabClosed = true;
			if (pendingPage != null){
				pendingPage.finish("closed");
			}
		}
	};
	browser.tabs.onRemoved.addListener(onTabRemoved);

	try {
		const storage = await browser.storage.local.get();
		if (!storage.enabled){
			return;
		}
		if (storage.daysheet_lastAttempt != null && new Date() - storage.daysheet_lastAttempt < RETRY_WAIT_MS){
			return;
		}
		const duePages = getDuePages(storage);
		if (duePages.length == 0){
			return;
		}
		await browser.storage.local.set({daysheet_lastAttempt: new Date()});

		let consecutiveTimeouts = 0;
		for (const {providerNum, dateString} of duePages){
			const pageResult = waitForPage(providerNum, dateString);
			const url = urlDaySheet(urlOrigin, providerNum, dateString);
			if (tabId == null){
				tabId = (await browser.tabs.create({url, windowId, active: false})).id;
			}
			else {
				await browser.tabs.update(tabId, {url});
			}

			const result = await pageResult;
			if (result != "saved"){
				console.warn(`Daysheet not saved (${result}): provider ${providerNum}, ${dateString}`);
			}
			consecutiveTimeouts = result == "timeout" ? consecutiveTimeouts + 1 : 0;
			if (isTabClosed || consecutiveTimeouts >= MAX_CONSECUTIVE_TIMEOUTS){
				break;
			}
		}
	} finally {
		browser.tabs.onRemoved.removeListener(onTabRemoved);
		if (pendingPage != null){
			pendingPage.finish("failed");
		}
		if (tabId != null && !isTabClosed){
			await browser.tabs.remove(tabId).catch(console.error);
		}
		isFetching = false;
	}
}


// -> Promise of "saved", "failed", "timeout" or "closed"
function waitForPage(providerNum, dateString){
	return new Promise((resolve) => {
		const finish = (result) => {
			clearTimeout(timer);
			pendingPage = null;
			resolve(result);
		};
		const timer = setTimeout(() => finish("timeout"), PAGE_TIMEOUT_MS);
		pendingPage = {providerNum, dateString, finish};
	});
}


/*
- returns the Daysheets that need to be fetched, as an array of {providerNum, dateString}.
- a Daysheet is due if it hasn't been saved yet today, or
if check_frequency is above 0 and that many hours have passed since it was saved.
*/
function getDuePages(storage){
	const now = new Date();
	const checkFrequencyInHours = Number(storage.check_frequency);
	const numDaysInAdvance = Math.max(0, Number(storage.date_offset) || 0);

	const duePages = [];
	for (const providerNum of new Set(getProviderList(storage.provider_number))){
		for (let i = 0; i <= numDaysInAdvance; i++){
			const dateString = toDateString(todayPlusOffset(i));
			const saved = findDaysheet(storage.saveDaysheet, providerNum, dateString);
			const fetchedAt = saved && saved.fetchedAt;
			const isDue = fetchedAt == null
				|| toDateString(fetchedAt) != toDateString(now)
				|| (checkFrequencyInHours > 0 && now - fetchedAt >= checkFrequencyInHours*60*60*1000);
			if (isDue){
				duePages.push({providerNum, dateString});
			}
		}
	}
	return duePages;
}


/*
- replaces the saved Daysheet for the given provider and date. Leaves the others as is.
- discards Daysheets for past dates, and for providers that are not in the settings.
*/
async function saveOneDaysheet(providerNum, dateString, table){
	const storage = await browser.storage.local.get();
	const today = toDateString(new Date());

	const saveDaysheet = [];
	for (const provider of new Set(getProviderList(storage.provider_number))){
		const old = (storage.saveDaysheet || []).find((item) => item.providerNum == provider);
		let daysheets = ((old && old.daysheets) || []).filter((daysheet) => toDateString(daysheet.date) >= today);
		if (provider == providerNum && dateString >= today){
			daysheets = daysheets.filter((daysheet) => toDateString(daysheet.date) != dateString);
			daysheets.push({date: dateFromString(dateString), table: table, fetchedAt: new Date()});
		}
		saveDaysheet.push({providerNum: provider, daysheets: daysheets});
	}
	await browser.storage.local.set({saveDaysheet});
}


function urlDaySheet(urlOrigin, providerNum, dateString){
	return urlOrigin + "report/displayDaysheet.do?dsmode=all&provider_no=" + encodeURIComponent(providerNum)
		+ "&sdate=" + dateString + "&edate=" + dateString + "&sTime=8&eTime=18";
}
