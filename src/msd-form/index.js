/**
 * Registers mhh/form block
 * 
 * @since 1.0.0
 */
import { registerBlockType } from "@wordpress/blocks";
import Edit from "./edit";
import Save from "./save";
import metadata from "./block.json";

registerBlockType( metadata.name, {
	title: metadata.title,
	attributes: metadata.attributes,
	edit: Edit,
	save: Save,
} );
