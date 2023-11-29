/**
 * Registers mhh/popup block and initialises edit and save for block
 * 
 * @since 1.0.0
 */
import { registerBlockType } from "@wordpress/blocks";
import "./scss/main.scss";
import metadata from "./block.json";
import Edit from './edit';
import Save from './save';

registerBlockType(metadata.name, {
  title: metadata.title,
  attributes: metadata.attributes,
  edit: Edit,
  save: Save,
});
