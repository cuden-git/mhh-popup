/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./src/inc/popup.js":
/*!**************************!*\
  !*** ./src/inc/popup.js ***!
  \**************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/**
 * Popup Class for front end
 * 
 * @since 1.0.0
 */
class Popup {
  // Constructer
  constructor(msg) {
    this.pageId = parseInt(feJsData.pageID);

    // check that current pageId is in popupPagesIds array
    if (feJsData.popupPagesIds.indexOf(this.pageId) === -1) {
      return;
    }
    this.popupId = parseInt(feJsData.popupId);
    //variable that stores the REST data
    this.data;
    //modal element
    this.modal;
    // modal veil
    this.modalVeil;
    this.modalShowing = false;
    this.docBody = document.body;
    this.cookieName = "msd-popup";
    // Form element
    this.form;
    //Form submit button
    this.formBtn;
    //Boolean. Whether the form has been submitted
    this.formSubmitted = false;
    //Form closed without submission. true/false
    this.formClosed = false;
    //The selected form radio option
    this.formSelection;
    this.submissionMsg;
    this.closeBtn;
    this.nonce;
    this.viewportH = window.innerHeight;
    //scroll percentage trigger
    this.scrollPc;
    this.checkForCookie();
    this.getData();
    document.addEventListener("mouseleave", () => {
      this.showModal();
    });
    window.addEventListener('resize', () => {
      this.viewportH = window.innerHeight;
      this.setObserverTargetT();
      console.log('Resize this.viewportH = ' + this.viewportH);
    });
  }

  // Fetch popup content data
  getData() {
    fetch(feJsData.restURL + 'msd/v1/popup/' + this.popupId).then(resp => resp.json()).then(response => {
      console.log("response", response);
      //once responsce has been received assign to Class properties
      this.data = response;
      this.scrollPc = this.data.attrs.scrollTrigger;
      //Create the modal markup
      this.createModal();
      console.log("response.inner = ", this.data.inner);
    });
  }

  //Sends the form selection when submitted for backend processing
  sendData() {
    const body = {
      form_data: this.formSelection,
      popup_id: this.popupId,
      nonce: this.nonce
    };
    console.log("send data stringify" + JSON.stringify(body));
    fetch(feJsData.restURL + "msd/v1/popup/form-data", {
      method: "POST",
      headers: {
        Accept: "application.json",
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    }).then(response => {
      console.log("submit response", response);
    });
  }

  //Markup for modal holding survey content and eventhandlers 
  createModal() {
    if (this.checkForCookie()) {
      return;
    }
    this.setObserverTarget();
    this.modal = document.createElement("div");
    this.modal.classList.add("modal", "popup", "popup--" + this.data.attrs.colourScheme);
    let output = `<div class="modal__head"><button class="modal__btn-close"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 384.20001"><path d="m 379.65,322.9 -131.2,-131.7 131.5,-130 c 5.4,-5.4 5.4,-14.2 0,-19.6 L 342.55,4 c -2.6,-2.6 -6.1,-4 -9.8,-4 -3.7,0 -7.2,1.5 -9.8,4 L 192.05,133.6 60.95,4.1 c -2.6,-2.6 -6.1,-4 -9.8,-4 -3.7,0 -7.2,1.5 -9.8,4 L 4.05,41.7 c -5.4,5.4 -5.4,14.2 0,19.6 l 131.5,130 -131.1,131.6 c -2.6,2.6 -4.1,6.1 -4.1,9.8 0,3.7 1.4,7.2 4.1,9.8 l 37.4,37.6 c 2.7,2.7 6.2,4.1 9.8,4.1 3.5,0 7.1,-1.3 9.8,-4.1 L 192.05,248.9 322.75,380 c 2.7,2.7 6.2,4.1 9.8,4.1 3.5,0 7.1,-1.3 9.8,-4.1 l 37.4,-37.6 c 2.6,-2.6 4.1,-6.1 4.1,-9.8 -0.1,-3.6 -1.6,-7.1 -4.2,-9.7 z" /></svg></button></div>
      <div class="modal__content">
        ${this.parseData()}
      </div>`;
    this.modal.innerHTML = output;
    this.closeBtn = this.modal.querySelector(".modal__btn-close");
    this.closeBtn.addEventListener("click", e => {
      this.closeModal();
    });
    this.form = this.modal.querySelector("form");
    this.formBtn = this.modal.querySelector(".popup__form-btn");
    this.nonce = this.modal.querySelector("#msd_popup_nonce").value;
    if (this.formBtn) {
      this.formBtn.addEventListener("click", e => {
        e.preventDefault();
        this.setCookie(true);
        this.formSubmitted = true;
        this.sendData();
        this.showSubmitMsg();
      });
    }
    this.enableSubmit();
    return output;
  }

  //Use fetched response data to build the popup content
  parseData() {
    let data = "";
    if (this.data) {
      const inner = this.data.inner;
      console.log("inner = ", inner);
      for (let i = 0; i < inner.length; i++) {
        data += inner[i].tag;
        if (inner[i].type === 'msd/form') {
          this.submissionMsg = inner[i].attrs.formSubmissionMsg;
        }
      }
    }
    return data;
  }

  //sets cookie after form sumission
  setCookie(formSubmitted) {
    let cookieVal, expirationDate, expiresVal;
    if (!this.checkForCookie()) {
      //set expiration date for one year
      if (formSubmitted) {
        cookieVal = "form-submitted";
        expirationDate = new Date();
        expirationDate.setFullYear(expirationDate.getFullYear() + 1);
        expiresVal = " expires=" + expirationDate.toUTCString() + "; ";
      } else {
        expiresVal = "";
        cookieVal = "form-closed";
      }
      document.cookie = this.cookieName + "=" + cookieVal + ";" + expiresVal + "path=/";
    }
  }

  // Checks if cookie has been set
  checkForCookie() {
    let cookieIsSet = false;
    if (document.cookie.indexOf(this.cookieName) !== -1) {
      cookieIsSet = true;
    }
    return cookieIsSet;
  }

  //Creates the semi transparent veil that covers the screen modal is launched
  createModalVeil() {
    if (!this.modalVeil) {
      this.modalVeil = document.createElement("div");
      this.modalVeil.setAttribute("id", "modal-veil");
      this.modalVeil.setAttribute("class", "modal-veil");
      this.modalVeil.addEventListener("click", () => {
        this.closeModal();
      });
    }
    this.docBody.appendChild(this.modalVeil);
  }

  // close modal handler
  closeModal() {
    this.modal.remove();
    this.modalVeil.remove();
    this.docBody.style.overflow = "";
    this.modalShowing = false;
    this.formClosed = true;
    this.observationEle.remove();
  }

  // show modal handler
  showModal() {
    if (!this.data.attrs.pages && !this.modal) {
      return;
    }
    if (!this.modalShowing && this.formClosed === false && this.data.attrs.pages.indexOf(this.pageId.toString()) !== -1 && !this.checkForCookie()) {
      //If current page ID is a value in the pages array set cookie
      this.createModalVeil();
      this.docBody.style.overflow = "hidden";
      this.docBody.appendChild(this.modal);
      this.modalShowing = true;
    }
  }

  // enables the form subnit button when a selection is made
  enableSubmit() {
    if (this.formBtn) {
      let radioBtns = [...this.form.querySelectorAll("input[type=radio]")];
      radioBtns.forEach(item => {
        item.addEventListener("change", () => {
          if (this.formBtn.disabled) {
            this.formSelection = item.value;
            this.formBtn.disabled = false;
          }
        });
      });
    }
  }

  // retrieves the full height of the HTML document
  getDocHeight() {
    const bodyEle = document.body;
    const htmlEle = document.documentElement;
    const docHeight = Math.max(bodyEle.getBoundingClientRect().height, htmlEle.getBoundingClientRect().height);
    return docHeight;
  }

  // Positions the Observer element on the page
  setObserverTargetT() {
    //sets the observer intersection element's top
    if (this.observationEle) {
      const docH = this.getDocHeight(); //page height including parts outside viewport
      const scrollableH = docH - this.viewportH; // total height of document parts outside of viewport vertically
      const observationEleT = this.viewportH + scrollableH * this.scrollPc;
      this.observationEle.style.top = observationEleT + "px";
      console.log('observationEleT = ' + observationEleT);
    }
  }

  // Creates and appends an element that will be tracked by IntersectionObserver();
  setObserverTarget() {
    this.observationEle = document.createElement("div");
    this.observationEleStyles = {
      position: "absolute",
      left: 0,
      width: "1px",
      height: "1px"
    };
    Object.assign(this.observationEle.style, this.observationEleStyles);
    this.setObserverTargetT();
    this.docBody.appendChild(this.observationEle);
    const iObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          this.showModal();
          observer.unobserve(entry.target);
          this.observationEle.remove();
        }
      });
      console.log('iObserver entries = ', entries);
    });
    iObserver.observe(this.observationEle);
  }

  // Displays a message after the form has been submitted
  showSubmitMsg() {
    const contentArea = this.modal.querySelector('.modal__content');
    const removeableEles = [...this.modal.querySelectorAll('.modal__content > *:not([data-popup-stay])')];
    removeableEles.forEach(ele => {
      ele.remove();
    });
    if (this.submissionMsg) {
      const paragraph = document.createElement('p');
      paragraph.classList.add('popup__submit-msg');
      paragraph.innerHTML = this.submissionMsg;
      contentArea.appendChild(paragraph);
    }
    console.log('this.submissionMsg = ', this.submissionMsg);
    console.log('removeabbleEles = ', removeableEles);
  }
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (Popup);

/***/ }),

/***/ "./src/scss/main.scss":
/*!****************************!*\
  !*** ./src/scss/main.scss ***!
  \****************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
// extracted by mini-css-extract-plugin


/***/ })

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/ 	
/************************************************************************/
var __webpack_exports__ = {};
// This entry need to be wrapped in an IIFE because it need to be isolated against other modules in the chunk.
(() => {
/*!**********************!*\
  !*** ./src/index.js ***!
  \**********************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _inc_popup__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./inc/popup */ "./src/inc/popup.js");
/* harmony import */ var _scss_main_scss__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./scss/main.scss */ "./src/scss/main.scss");

//Entry point for SCSS files


// Create and initialise and instance of the Popup class
addEventListener("DOMContentLoaded", event => {
  const pu = new _inc_popup__WEBPACK_IMPORTED_MODULE_0__["default"]();
});
})();

/******/ })()
;
//# sourceMappingURL=index.js.map