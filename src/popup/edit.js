/**
 * Edit component for mhh/popup block
 * 
 * @since 1.0.0
 */
import { InnerBlocks, useBlockProps } from "@wordpress/block-editor";
import PopupInspector from "./inc/popup-inspector";
import "./scss/main.scss";
import { select, useSelect, dispatch } from '@wordpress/data';
import { useEffect } from "@wordpress/element";
import apiFetch from "@wordpress/api-fetch";

/**
 * The edit function describes the structure of your block in the context of the
 * editor. This represents what the editor will render when the block is used.
 *
 * @see https://developer.wordpress.org/block-editor/reference-guides/block-api/block-edit-save/#edit
 *
 * @return {Element} Element to render.
 */
const Edit = (props) => {console.log('edit props = ', props);
  const blockProps = useBlockProps();
  // Restricts which blocks can be used for Popup block
  const ALLOWED_BLOCKS = ["core/paragraph", "core/heading", "mhh/image", "mhh/form"];
  // Starting template for when post is created
  const TEMPLATE = [
    ["mhh/image"], 
    ["core/paragraph", { placeholder: 'Paragraph text' }], 
    ["core/heading", { placeholder: 'Heading text' }], 
    ["mhh/form", { placeholder: "Form" }]
  ]
  // Extract block attributes
  const { attributes, setAttributes } = props;
  const { colourScheme, pages, scrollTrigger, postId } = attributes;
  const { isSavingPost, isAutoSavingPost } = useSelect( (select) => {
    return {
      isSavingPost: select('core/editor').isSavingPost()
    }
  })

  // When block mounts
  useEffect(() => {
    setAttributes({postId: select("core/editor").getCurrentPostId()});
    console.log('meta', select('core/editor').getEditedPostAttribute('meta'));
  }, []);

  //Detect when post is saved
  useEffect(() => {
    if(isSavingPost) {
      //Prevent saving
      dispatch('core/editor').lockPostSaving('pages-arr');

      //If pages have not been set then dispatch notice
      if(!pages.length) {
        dispatch( 'core/notices' ).createNotice(
          'error',
          'There are no pages selected for this popup',
          { 
            id: 'msd-pages-selection-error', 
            isDismissible: true,
          }
        );
      }

      //Send array of selected post IDs
      apiFetch({ 
        path: "msd/v1/popup/pages",
        method: 'POST',
        data: { pages: JSON.stringify(pages), popup_id: postId }
      })
      .then((response) => {
        // Allow save once response is received
        dispatch('core/editor').unlockPostSaving('pages-arr');
        console.log('saved pages', response);
      });
    }
  }, [isSavingPost]);

  // Detects if pages variable changes
  useEffect(() => {
    // Removes error notice if pages array is not empty
    if(pages.length) {
      dispatch( 'core/notices' ).removeNotice('msd-pages-selection-error');
    }
  }, [pages]);

  console.log("props", props);
  // Return JSX for block
  return (
     <div {...blockProps}>
      <div className={'popup popup--' + colourScheme}>
        <InnerBlocks 
          allowedBlocks={ALLOWED_BLOCKS}
          template={TEMPLATE}
        />
        <PopupInspector
          colourScheme={colourScheme}
          selectedPages={pages}
          scrollTrigger={scrollTrigger}
          postId={postId}
          onChange={(val) => {
            setAttributes({colourScheme: val.colourScheme, pages: val.selectedPages, scrollTrigger: val.scrollTrigger});
          }}
        />
      </div>
     </div>
  );
}

export default Edit;
