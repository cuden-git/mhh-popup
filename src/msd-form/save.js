/**
 * Save component for mhh/form block
 * 
 * @since 1.0.0
 */
import { useBlockProps } from '@wordpress/block-editor';

/**
 * The save function defines the way in which the different attributes should
 * be combined into the final markup, which is then serialized by the block
 * editor into `post_content`.
 *
 * @see https://developer.wordpress.org/block-editor/reference-guides/block-api/block-edit-save/#save
 *
 * @return {Element} Element to render.
 */
Save = (props) => {
	console.log("save props", props);
    const blockProps = useBlockProps.save();
    const { formOpts, formBtnLabel, formSubmissionMsg } = props.attributes;

    return (
      <div {...blockProps}>
        <form>
          {formOpts.map((item, index) => {
            return (
              <label key={index}>
                <input type="radio" value={item.value} /> {item.label}
              </label>
            );
          })}
          <button>{formBtnLabel}</button>
        </form>
      </div>
    );
}

export default Save;
