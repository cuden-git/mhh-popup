/**
 * Registers mhh/image block
 * 
 * @since 1.0.0
 */
import { registerBlockType } from '@wordpress/blocks';
import metadata from './block.json';
import Edit from './edit';
import Save from './save';

registerBlockType( metadata.name, {
	title: metadata.title,
  attributes: metadata.attributes,
	edit: Edit,
	save: Save,
} );
