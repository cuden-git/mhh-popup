/**
 * Save component for mhh/popup block
 * 
 * @since 1.0.0
 */
import { InnerBlocks, useBlockProps } from "@wordpress/block-editor";

/**
 * The save function defines the way in which the different attributes should
 * be combined into the final markup, which is then serialized by the block
 * editor into `post_content`.
 *
 * @see https://developer.wordpress.org/block-editor/reference-guides/block-api/block-edit-save/#save
 *
 * @return {Element} Element to render.
 */
  const Save = () => {
  const blockProps = useBlockProps.save();

  return(
    <div {...blockProps}>
      <div class="popup">
        <InnerBlocks.Content />
      </div>
    </div>
  )
}

export default Save;
