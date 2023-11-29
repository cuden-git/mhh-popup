/**
 * Edit component for mhh/image block
 * 
 * @since 1.0.0
 */
import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import { MediaUpload, MediaUploadCheck } from "@wordpress/block-editor";
import { useState, useEffect } from '@wordpress/element';

/**
 * The edit function describes the structure of your block in the context of the
 * editor. This represents what the editor will render when the block is used.
 *
 * @see https://developer.wordpress.org/block-editor/reference-guides/block-api/block-edit-save/#edit
 *
 * @return {Element} Element to render.
 */
const Edit = ({setAttributes, attributes}) => {
	const{imgSrc} = attributes;
	const [imgBtnLabel, setImgBtnLabel] = useState('Select image');
	const [emptyImgClass, setEmptyImgClass] = useState(' popup__img--empty');

	// Sets button label and figure element class when imgSrc variable changes
	useEffect(() => {
		if(imgSrc) {
			setImgBtnLabel('Change image');
			setEmptyImgClass('');
		}
	}, [imgSrc]);

	return (
		<div { ...useBlockProps() }>
			<figure className={"popup__img" + emptyImgClass}>
				<img src={imgSrc} />
				<MediaUploadCheck>
					<MediaUpload
						onSelect={(media) => {
							if(media.type === "image") {
								setAttributes({
									imgSrc: media.url,
									mediaId: media.id
								});
							}
						}}
						allowedTypes={ ['image'] }
						multiple={false}
						render={({ open, url }) => (
							<button onClick={open}>
								{imgBtnLabel}
							</button>
						)}
					/>
				</MediaUploadCheck>
			</figure>
		</div>
	);
}

export default Edit;
