


function returnEmptyKeybinding(){
	return {
	  ctrlKey: false,
	  shiftKey: false,
	  altKey: false,
	  key: ''
	};
  }

  // stored_settings.provider_number -> list of String
function getProviderList(providersObject){
	let providerList = [];
	providerList.push(providersObject.providernum_1);
	providerList.push(providersObject.providernum_2);
	providerList.push(providersObject.providernum_3);
	providerList.push(providersObject.providernum_4);
	providerList.push(providersObject.providernum_5);
	providerList.push(providersObject.providernum_6);
	providerList.push(providersObject.providernum_7);
	providerList.push(providersObject.providernum_8);
	providerList.push(providersObject.providernum_9);
	providerList.push(providersObject.providernum_10);
	providerList.push(providersObject.providernum_11);
	providerList.push(providersObject.providernum_12);
	providerList.push(providersObject.providernum_13);
	providerList.push(providersObject.providernum_14);
	providerList.push(providersObject.providernum_15);
	providerList.push(providersObject.providernum_16);
	providerList.push(providersObject.providernum_17);
	providerList.push(providersObject.providernum_18);
	providerList.push(providersObject.providernum_19);
	providerList.push(providersObject.providernum_20);

	// console.log(providerList);
	return providerList.map(val => val.trim()).filter(val => val !== "");

}

function getURLOrigin(){
	const  urlElements = (window.location.pathname.split('/', 2));
	const firstUrlElement = (urlElements.slice(1));
	return window.location.origin + '/' + firstUrlElement + '/';
}

function getURLOriginFromString(fullURL){
	const  urlElements = (fullURL.split('/', 2));
	const urlOrigin = urlElements.slice(0);
	const firstUrlElement = (urlElements.slice(1));
	return urlOrigin + '/' + firstUrlElement + '/';
}


/* 
- returns today's date as DD-MM-YYY
 */
function todayDateDDMMMYYYY(){
	const month = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
	const today = new Date();
	const todayDate = today.getDate();
	const todayMonth = month[today.getMonth()];
	const todayYear = today.getFullYear();

	const todayFullDate = todayDate + '-' + todayMonth + '-' + todayYear;
	return todayFullDate;
}

/* 
- returns today's date as YYYY-MM-DD
 */
function todayDateYYYYMMDD(){
	// const month = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
	// const today = new Date();
	// const todayDate = today.getDate();
	// const todayMonth = today.getMonth()+1;
	// const todayYear = today.getFullYear();

	const todayFullDate = new Date().toLocaleDateString('en-CA');
	// console.log(todayFullDate);
	return todayFullDate;
}
	

/* 
PURPOSE
- if the given element already exists in the document, remove it and the br after it.
 */
function removeAlreadyExistingElementAndBrTag(element){
	if(!!element){
		const brTag = element.nextElementSibling;
		// console.log(brTag.tagName);
		if (brTag.tagName=="BR"){
			brTag.remove();
		}
		element.remove();
	}
}

/////////////////////////////////////////////////////
// Date
/////////////////////////////////////////////////////


// int -> Date
function todayPlusOffset(dayOffset){
	let targetDate = new Date();
	targetDate.setDate(targetDate.getDate()+dayOffset);
	return targetDate;
}

// Date -> String as YYYY-MM-DD
function toDateString(date){
	return date.toLocaleDateString('en-CA');
}

// String as YYYY-MM-DD -> Date, at midnight local time
function dateFromString(dateString){
	const [year, month, day] = dateString.split('-').map(Number);
	return new Date(year, month-1, day);
}

// String as YYYY-M-D (as used by the DS button) -> String as YYYY-MM-DD. null if not a date.
function normalizeDateString(dateString){
	if (!/^\d{4}-\d{1,2}-\d{1,2}$/.test(dateString)){
		return null;
	}
	return toDateString(dateFromString(dateString));
}

// returns the saved Daysheet for the given provider and date (YYYY-MM-DD). undefined if there is none.
function findDaysheet(saveDaysheet, providerNum, dateString){
	const provider = (saveDaysheet || []).find((item) => item.providerNum == providerNum);
	return ((provider && provider.daysheets) || []).find((daysheet) => toDateString(daysheet.date) == dateString);
}
