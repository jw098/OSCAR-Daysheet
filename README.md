# OSCAR-Daysheet

Automatically save the daysheet in OSCAR EMR.

# Disclaimer:

This extension has only been tested on the WELL Health implementation of OSCAR EMR, in BC, in Classic view. Due to the nature of a browser extension, I am unable to guarantee it will work with every EMR update, and you use it at your own risk. Using this web extension may result in errant behavior in the EMR.

Feel free to contact me if you notice any bugs. Please also reach out if you have a different version of OSCAR and are interested in getting this extension to work in your OSCAR version.

# User Guide

## Adjust the Settings
- Click the extension’s icon in the toolbar -> Settings.
- Ensure the "Enabled" checkbox is checked
- Dates: Set the number of days to look in advance. The daysheets will be saved for all these days.
- Check Frequency: Daysheets are saved once per day. To also re-check them during the day, set the number of hours to wait between checks (0 = once per day only).
  - NOTE: Checks only happen when the OSCAR schedule page loads or refreshes.
- Provider number: Input the provider number(s) for all desired providers. These providers will have their daysheets saved. To find the provider number, open that user’s Daysheet (click the DS button on the schedule). Within the URL, you will see "provider_no=X", where X is the provider number.
- 	Click "Save" at the top to save these settings.

## Fetch Daysheet data
- Load the OSCAR schedule page (day view). The first time it loads each day, the extension opens the Daysheet pages in a background tab, one after another, saves them, then closes the tab. Let the tab finish; closing it stops the fetch.
- If some Daysheets could not be saved, they are retried when the schedule page loads or refreshes at least 30 minutes later.
- Opening a Daysheet yourself with the DS button also saves it, if that provider is in your settings. Use this to update a Daysheet right away.
- To view the Daysheet. Click the extension’s icon in the toolbar -> View Daysheet.
