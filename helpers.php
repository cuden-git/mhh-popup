<?php
/**
 * Functions to initialise this plugin
 * 
 * @since 1.0.0
 */

declare(strict_types=1);

namespace Mhh\PopupSurvey\Helpers;

use Mhh\PopupSurvey\Classes\Endpoints;
use Mhh\PopupSurvey\Classes\RegisterPopupBlocks;

function plugin_init()
{
    /**
     * Register custom post type
     */
    register_cpt();

    /**
     * Register styles and scripts
     */
    enqueue_fe_scripts();

    /**
     * Register custom endpoints used by plugin
     */
    new Endpoints();

    /**
     * Register Popup blocks
     */
    new RegisterPopupBlocks(CPT_NAME, PLUGIN_VERSON);
}

/**
 * Register popup custom post type
 */
function register_cpt()
{
    add_action(
        'init',
        static function () {
            register_post_type(
                CPT_NAME,
                [
                'label' => __('Popup', 'msd'),
                'public' => true,
                'menu_position' => 5,
                'menu_icon' => 'dashicons-external',
                'supports' => [
                    'title',
                    'editor',
                    'thumbnail',
                    'author',
                    'revisions',
                    'custom-fields',
                ],
                'show_in_rest' => true,
                'rewrite' => [
                    'slug' => 'popup',
                ],
                'template' => [
                ['mhh/popup',
                [
                    'lock' => ['remove' => false],
                ],
                ],
                ],
                'labels' => [
                'singular_name' => __('popup', 'msd'),
                'add_new_item' => __('Add new popup', 'msd'),
                'new_item' => __('New popup', 'msd'),
                'view_item' => __('View popup', 'msd'),
                'not_found' => __('No popups found', 'msd'),
                'not_found_in_trash' => __('No popups found in trash', 'msd'),
                'all_items' => __('All Popups', 'msd'),
                'insert_into_item' => __('Insert into popup', 'msd'),
                ],
                ]
            );
        }
    );
}

/**
 * Enqueue JS and CSS assets for front end.
 * 
 * @since 1.0.0
 */
function enqueue_fe_scripts()
{
    add_action('wp_enqueue_scripts', static function () {
        $currentPageId = get_the_ID();
        $pageIds = msd_get_popup_page_ids($currentPageId);
        $handle = 'msd-popup-fe-';

        //only load resources if at least one page id is assigned to the popup block
        if (in_array($currentPageId, $pageIds['page_ids'], true)) {
            $popupId = get_post_meta($currentPageId, POPUP_META_KEY, true);
            wp_enqueue_style($handle . 'css', plugins_url('/build/index.css', __FILE__), [], PLUGIN_VERSON);
            wp_enqueue_script($handle . 'js', plugins_url('/build/index.js', __FILE__), [], PLUGIN_VERSON, true);
            wp_localize_script(
                $handle . 'js',
                'feJsData',
                [
                'restURL' => get_rest_url(),
                'pageID' => $currentPageId,
                //an array of page ids that the popup appears on
                'popupPagesIds' => $pageIds['page_ids'],
                'popupId' => $pageIds['popup_id'],
                ]
            );
        }
    });
}

/**
 * Retrieves an array of page ids that the popup should appear on.
 *
 * @since 1.0.0
 *
 * @param int $pageId the current front end page ID being viewed.
 *
 * @return array Returns array of page IDs the popup should appear on and the popup post ID.
 */
function msd_get_popup_page_ids(int $pageId): array
{
    $popupId = null;
    $pageIdsArr = [];
    $popupPosts = \get_posts(
        [
        'post_type' => CPT_NAME,
        'numberposts' => -1,
        'meta_key' => POPUP_META_KEY,
        ]
    );

    if ($popupPosts) {
        foreach ($popupPosts as $post) {
            $postMetaVal = \get_post_meta($post->ID, POPUP_META_KEY, true);
            $pageIdsArr = array_map(
                'intval',
                array_unique(
                    array_merge(
                        $pageIdsArr,
                        $postMetaVal
                    ),
                    SORT_REGULAR
                )
            );

            if ($popupId === null && in_array($pageId, $pageIdsArr, true)) {
                $popupId = $post->ID;
            }
        }
    }

    return ['page_ids' => array_values($pageIdsArr), 'popup_id' => $popupId];
}
