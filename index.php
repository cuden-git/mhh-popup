<?php
/**
 * Plugin Name: MHH Popup Survey
 * Author: MSD
 * Author URI: https://www.msd.com
 * Description: Create popup modal window surveys and assign it to specific pages. 
 * Version: 1.0.0
 * 
 * @package MSD Popup Survey
 */

declare(strict_types=1);

namespace Mhh\PopupSurvey;

use Mhh\PopupSurvey\Helpers as Helpers;

if (! defined('ABSPATH') ) {
    exit;
}

/**
 * Global variables.
 */
require_once __DIR__ . '/vars.php';

/**
 * Classes
 */
require_once PLUGIN_DIR_PATH . 'classes/Endpoints.php';
require_once PLUGIN_DIR_PATH . 'classes/ParseBlocks.php';
require_once PLUGIN_DIR_PATH . 'classes/RegisterPopupBlocks.php';

/**
 * Load dependencies.
 */
// require_once PLUGIN_DIR_PATH . 'vendor/autoload.php';

/**
 * Helper functions.
 */
require_once PLUGIN_DIR_PATH . 'helpers.php';

/**
 * Initialise plugin.
 */
Helpers\plugin_init();

