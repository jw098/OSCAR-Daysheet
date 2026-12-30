/*
- runs on the OSCAR schedule page and on the Daysheet page.
- Schedule page: tells background.js that OSCAR is open, so it can open any Daysheet pages that are due.
- Daysheet page: scrapes the table and sends it to background.js to be saved. This happens
whether the page was opened by background.js, or by the user clicking the "DS" button.
*/
runSaveDaysheet();

async function runSaveDaysheet(){
	const storage = await browser.storage.local.get("enabled");
	if (!storage.enabled){
		return;
	}

	if (window.location.pathname.endsWith("/report/displayDaysheet.do")){
		await sendDaysheet();
	}
	// the "DS" button is only on the day view of the schedule. providercontrol.jsp is also used for other views and popups.
	else if (document.querySelector("input[name='daysheetview']")){
		await browser.runtime.sendMessage({type: "scheduleLoaded", urlOrigin: getURLOrigin()});
	}
}

async function sendDaysheet(){
	const params = new URLSearchParams(window.location.search);
	const startDate = normalizeDateString(params.get("sdate"));
	const endDate = normalizeDateString(params.get("edate"));
	// only save full Daysheets for a single day.
	if (params.get("dsmode") != "all" || startDate == null || startDate != endDate){
		return;
	}

	await browser.runtime.sendMessage({
		type: "daysheetLoaded",
		providerNum: params.get("provider_no"),
		dateString: startDate,
		table: scrapeDaysheetTable()
	});
}

/*
- returns array of array of String. The first row is the header.
- returns null if there is no Daysheet table (e.g. OSCAR displayed an error).
NOTE: the page's first table is just the print/exit bar, which has a single header cell.
*/
function scrapeDaysheetTable(){
	const table = Array.from(document.querySelectorAll("body > table")).find(
		(table) => table.rows.length > 0 && table.rows[0].querySelectorAll("th").length > 1);
	if (table == null){
		return null;
	}

	return Array.from(table.rows).map((row) =>
		Array.from(row.cells).map((cell) => cell.textContent.trim().replace(/(\r\n|\n|\r)/gm, " ")));
}
