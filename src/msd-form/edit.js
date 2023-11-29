/**
 * Edit component for mhh/form block
 * 
 * @since 1.0.0
 */
import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import { RadioControl, Button } from '@wordpress/components';
import FormInspector from './inc/form-inspector';
import { useState, useEffect } from '@wordpress/element';
import { RichText } from '@wordpress/block-editor';

const Edit = ({attributes, setAttributes}) => {
	const blockProps = useBlockProps();
	// Extract block attributes
	const {formOpts, formBtnLabel, formSubmissionMsg} = attributes;
	// CSS class for form when no form options have been selected
	const [emptyFormClass, setEmptyFormClass] = useState('');
	
	return(
		<div {...blockProps}>
			<form className={"popup__form" + emptyFormClass}>
				<fieldset>
					<RadioControl options={formOpts} className="popup__form-opts" onChange={() => false} />
					{!formOpts.length && (
						<p>Form empty</p>
					)}
				</fieldset>
				<Button variant='tertiary' className='popup__form-btn'>
					{formBtnLabel}
				</Button>
				<div className="popup__submission-msg">
					<RichText
							tagName="p"
							value={ formSubmissionMsg }
							allowedFormats={ [ 'core/bold', 'core/italic', 'core/link', 'core/paragraph' ] } 
							onChange={ (val) => {
								setAttributes({formSubmissionMsg: val})
							}}
							placeholder={ 'Enter a message to display after the form has been submitted' } 
					/>
				</div>
			</form>
			<FormInspector
				opts={formOpts}
				btnLabel={formBtnLabel}
				formSubmissionMsg={formSubmissionMsg}
				onChange={(val) => {
					let inspectorChanges = {
						formOpts: val.opts,
						formBtnLabel: val.btnLabel
					};
					setAttributes(inspectorChanges);
					setEmptyFormClass(() => {
						if(val.opts.length === 0 && val.btnLabel === '') {
							return ' popup__form--empty';
						}else {
							return '';
						}
					})
				}}
			/>
		</div>
	);	
}

export default Edit;
