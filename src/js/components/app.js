'use strict'

/**
 * Module Import
 */

import { addEventOnElements, getGreetingMsg } from './utils.js'
import { Tooltip } from './Tooltip.js'

/**
 * Toggle sidebar in small screen
 */

const /** {HTMLElement} */ $sidebar = document.querySelector('[data-sidebar]')

const /** {Array<HTMLElement>} */ $sidebarTogglers = document.querySelectorAll(
	'[data-sidebar-toggler]'
)

const /** {HTMLElement} */ $overlay = document.querySelector(
	'[data-sidebar-overlay]'
)

addEventOnElements($sidebarTogglers, 'click', function () {
	$sidebar.classList.toggle('active')
	$overlay.classList.toggle('active')
})


/**
 * Initialize tooltip behavior for all DOM elements with 'data-tooltip' attribute.
 */

const /** {Array<HTMLElement>} */ $tooltipElems = document.querySelectorAll('[data-tooltip]');
	
/* console.log("🚀 ~ tooltipElems:", $tooltipElems) */

$tooltipElems.forEach($elem => Tooltip($elem))




/**
 * Show greeting message on homepage
 */

const /** {HTMLElement} */ $greetingElem = document.querySelector('[data-greeting]')
const /** {number} */ currentHour = new Date().getHours()
$greetingElem.textContent = getGreetingMsg(currentHour);

/**
 * Show current date on homepage
 */

const /** {HTMLElement} */  $currentDataElem = document.querySelector('[data-current-date]')

$currentDataElem.textContent = new Date().toDateString().replace(',', ',')

/**
 * NoteBook create field
 */

const  /** {HTMLElement} */  $sidebarList = document.querySelector('[data-sidebar-list]')

const  /** {HTMLElement} */ $addNotebookBtn = document.querySelector('[data-add-notebook]')

/**
 * Shows a notebook creation field in  the sidebar when the 'Add Notebook' button is clicked.
 * The function dynamically adds a new notebook field element, makes it editable, and listens for
 * the 'ENTER' key to create a new notebook when pressed.
 */

const showNotebookField = function () {
	const /** {HTMLElement} */ $navItem = document.createElement('div');

	$navItem.classList.add('nav-item')

	$navItem.innerHTML = `
	 <span class="text text-label-large" data-notebook-field></span>
	 
	 <div class="state-layer"></div>
	 `;

	$sidebarList.appendChild($navItem)

	const /** {HTMLElement} */ $navItemField = $navItem.querySelector('[data-notebook-field]')

}

$addNotebookBtn.addEventListener('click', showNotebookField);
