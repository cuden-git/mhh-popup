# MHH Popup Survey Plugin

## What to expect from this plugin:
- Create a form allowing the user to answer a question from a selection of radio button options.
- Set the question using headers and paragraph blocks
- Add images
- Create multiple form options
- Set the form button label
- Choose the colour them for the form
- Choose the percentage of page scrolled before page form modal is displayed on front end
- Pick the pages the form will appear on
- Review the results to date for the survey

## Installation

### Requirements

- PHP 7.4 or higher

### How to install
#####Backend development
In the root of the plugin folder type,
`npm install`

#####Front-end development
Change directory to  `/front-end` then type,
`npm install`

### Development
`npm run start`

`npm run build` - for production

## Creating a survey
The popup survey is a custom post type so creating one is done like any other post type by selecting "Add new" in the admin sidebar.

![Add new popup](readme-imgs/admin-add-popup.jpg)

This will open the editor with a popup block inserted as a template. Within that block there is an image block, paragraph block, and form block preinserted as inner blocks. The inner blocks can be reordered or removed. 

![Popup template](readme-imgs/initial-block.jpg)

Additional inner blocks of paragraph, images, and headings can also be added. Only one form block can exist within the popup block.

![Block options](readme-imgs/inner-block-options.jpg)

The popup block inspector settings allows the editor to change the theme colour of the popup, pick which pages it is to appear on, and how much of the page is scrolled before it appears. The survey results are also displayed within this sidebar.

![Popup settings sidebar](readme-imgs/block-sidebar-settings.jpg)

#### Form setup
Clicking the form block reveals the inpector settings for it. This is where the form radio buttons are set along with the form submit button label. When there are no radio buttons set a "Form empty" message is displayed in their place.

![Setting form radio buttuns](readme-imgs/form-radio-opt.jpg)
![Form button label](readme-imgs/form-button-lable.jpg)

By clicking into the bottom section of the form the form submission message can be composed in the rich text editor provided. Only paragraphs are used here and hitting return twice will create a new paragraph.

### The Front end
The modal will appear providing the browser cookie from the form submission is not set. The 2 triggers for displaying the modal are;

- the mouse has left the browser viewport
- the page has been scrolled more than the percentage set in the block editor settings.

![Front end modal](readme-imgs/front-end-modal.jpg)

The modal can be dismissed by clicking the "x" in the top right of the modal window or anywhere on the backdrop. Doing so won't set a cookie but it will ensure the modal won't appear again unless the page is reloaded. A cookie will be set if the form is submitted.

After the form is submitted the message set in the block editor will be displayed. 

![Popup template](readme-imgs/submission-message.jpg)
