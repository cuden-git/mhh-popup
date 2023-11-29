<?php
/**
 * Functions, actions and filter hooks for WordPress admin
 * 
 * @since 1.0.0
 */
declare(strict_types=1);

namespace Mhh\PopupSurvey\Admin;

if (! defined('ABSPATH') ) {
    exit;
}

/**
 * Register the custom blocks for Popup post type only.
 * 
 * @since 1.0.0
 */
add_action('init', 'Mhh\PopupSurvey\Admin\msd_register_blocks');
function msd_register_blocks()
{
    global $pagenow, $cpt_name;

    if (is_admin()) {
        $post_type = '';

        if ('post-new.php' === $pagenow && isset($_GET['post_type']) ) {
            $post_type = $_GET['post_type'];
        }elseif ('post.php' === $pagenow && isset($_GET['post']) ) {
            $post_type = get_post((int)$_GET['post'])->post_type;
        }

        if ($post_type != $cpt_name) {
            return;
        }

        register_block_type(plugin_dir_path(__DIR__) . '/build/popup');
        register_block_type(plugin_dir_path(__DIR__) . '/build/msd-image');
        register_block_type(plugin_dir_path(__DIR__) . '/build/msd-form');

    }
}

/**
 * Enqueue Popup block JS and CSS assets for admin.
 * 
 * @since 1.0.0
 */
add_action('enqueue_block_editor_assets', 'Mhh\PopupSurvey\Admin\msd_popup_enqueue_admin_scripts');
function msd_popup_enqueue_admin_scripts()
{
    wp_enqueue_style('msd-popup',  plugin_dir_url(__DIR__) . '/build/popup/index.css');
    wp_enqueue_script('msd-blocks', plugin_dir_url(__DIR__) .  '/build/popup/index.js');
}

/**
 * Register the custom blocks for Popup post type only.
 * 
 * @since 1.0.0
 */
add_action('init', 'Mhh\PopupSurvey\Admin\msd_register_popup_cpt');
function msd_register_popup_cpt()
{
    global $cpt_name;

    register_post_type(
        $cpt_name, [
        'label' => __('Popup', 'msd'),
        'public' => true,
        'menu_position' => 5,
        'menu_icon' => 'dashicons-popup',
        'supports' => ['title', 'editor', 'thumbnail', 'author', 'revisions', 'custom-fields'],
        'show_in_rest' => true,
        'rewrite' => ['slug' => 'popup'],
        'template' => [['mhh/popup', [
        //'slug' => 'msd/popup-pattern'//FIXME://
        ]]],
        'labels' => [
        'singular_name' => __('popup', 'msd'),
        'add_new_item' => __('Add new popup', 'msd'),
        'new_item' => __('New popup', 'msd'),
        'view_item' => __('View popup', 'msd'),
        'not_found' => __('No popups found', 'msd'),
        'not_found_in_trash' => __('No popups found in trash', 'msd'),
        'all_items' => __('All Popups', 'msd'),
        'insert_into_item' => __('Insert into popup', 'msd')
        ],        
        ]
    );

    $post_type_object = get_post_type_object($cpt_name);
    $post_type_object->template = array(
    array( 'mhh/popup', array(
    'slug' => 'mhh/popup',
    ) )
    );
}

/**
 * Sets which blocks are allowed in a Popup post
 * 
 * @since 1.0.0
 */
add_filter('allowed_block_types_all', 'Mhh\PopupSurvey\Admin\msd_allowed_popup_blocks', 25, 2);
function msd_allowed_popup_blocks( $allowed_blocks, $editor_context )
{
    global $cpt_name;

    if($cpt_name === $editor_context->post->post_type ) { 
        $allowed_blocks = array(
        'msd/image',
        'core/paragraph',
        'core/heading',
        'msd/popup'
        );

        return $allowed_blocks;
    } else {
        return [];
    }
}
