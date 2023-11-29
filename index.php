<?php
/**
 * Plugin Name: MHH Popup Survey
 * 
 * @package MSD Popup Survey
 */
declare(strict_types=1);

namespace Mhh\PopupSurvey;

if (! defined('ABSPATH') ) {
    exit; // Exit if accessed directly.
}

/**
 * Global variables.
 */
require_once plugin_dir_path(__FILE__) . 'vars.php';

/**
 * Admin functions.
 */
require_once plugin_dir_path(__FILE__) . '/admin/admin.php';

/**
 * Front end functions.
 */
require_once plugin_dir_path(__FILE__) . '/front-end/popup-view.php';
