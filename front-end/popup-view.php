<?php
/**
 * Functionality relating to front end rendering of the popups
 * 
 * @since 1.0.0
 */
//TODO: Create namespace
declare(strict_types=1);

namespace Mhh\PopupSurvey\FrontEnd;

/**
 * Retrieves an array of page ids that the popu should appear on.
 * 
 * @since 1.0.0
 * 
 * @param int $page_id the current front end page ID being viewed.
 * 
 * @return array Returns array of page IDs the popup should appear on and the popup post ID.
 */
function msd_get_popup_page_ids($page_id)
{
    //$page_id is used to locate the popup post id that should appear on the page
    global $cpt_name, $m_key;

    $popup_id = null;
    $page_ids_arr = [];
    $popup_posts = get_posts(
        [
        'post_type' => $cpt_name,
        'numberposts' => -1,
        'meta_key' => $m_key
        ]
    );

    if($popup_posts) {

        foreach($popup_posts as $post) {
            $post_meta_val = get_post_meta($post->ID, $m_key, true);
            $page_ids_arr = array_map('intval', array_unique(array_merge($page_ids_arr, $post_meta_val), SORT_REGULAR));

            if($popup_id === null && in_array($page_id, $page_ids_arr)) {
                $popup_id = $post->ID;
            }
        }
    }

    return ['page_ids' => array_values($page_ids_arr), 'popup_id' => $popup_id];
}

/**
 * Enqueue JS and CSS assets for front end.
 * 
 * @since 1.0.0
 */
add_action('wp_enqueue_scripts', 'Mhh\PopupSurvey\FrontEnd\msd_popup_fe_assets');
function msd_popup_fe_assets()
{
    global $m_key;

    $current_page_ID = get_the_ID();
    $page_ids = msd_get_popup_page_ids($current_page_ID);

    if(in_array($current_page_ID, $page_ids['page_ids'])) {//only load resources if at least one page id is assigned to the popup block
        $popup_id = get_post_meta($current_page_ID, $m_key, true);
        wp_enqueue_style('msd-popup-styles-fe',  plugins_url('/build/index.css', __FILE__));
        wp_enqueue_script('msd-popup-js-fe', plugins_url('/build/index.js', __FILE__));
        wp_localize_script(
            'msd-popup-js-fe',
            'feJsData',
            [
            'restURL' => get_rest_url(),
            'pageID' => $current_page_ID,
            //an array of page ids that the popup appears on
            'popupPagesIds' => $page_ids['page_ids'],
            'popupId' => $page_ids['popup_id']
            ]
        );
    }
}

/**
 * Callback function for msd/v1/popup/id endpoint.
 * 
 * Parses blocks data and prepares the content, as HTML, for use in the front end
 * 
 * @since 1.0.0
 * 
 * @param array integer $params parameters sent when endpoint is called 
 */
function msd_popup_content($params)
{
    $data = [];
    $data['inner'] = [];
    $popup_id = $params['id'];
    $popup_post = get_post($popup_id);

    if($popup_post) {
        $blocks = parse_blocks($popup_post->post_content);
        $nonce_fields = wp_nonce_field('msd-popup-form', 'msd_popup_nonce', true, false);

        foreach($blocks as $block) {
            if($block['blockName'] === 'mhh/popup') {
                $data['attrs'] = $block['attrs'];
            }

            if(isset($block['innerBlocks'])) {
                foreach($block['innerBlocks'] as $innerBlock) {
                    $temp_arr = [];
                    $temp_arr['type'] = $innerBlock['blockName'];
                    $temp_arr['attrs'] = $innerBlock['attrs'];

                    if($innerBlock['blockName'] === 'msd/image' && isset($innerBlock['attrs']['mediaId'])) {
                        $temp_arr['tag'] = '<figure data-popup-stay>' . wp_get_attachment_image($innerBlock['attrs']['mediaId'], 'fullsize') . '</figure>';

                    }else if($innerBlock['blockName'] === 'msd/form') {
                        $temp_arr['tag'] = '<form class="popup__form"><fieldset>';

                        if(isset($innerBlock['attrs']['formOpts'])) {
                            foreach($innerBlock['attrs']['formOpts'] as $opt) {
                                  $temp_arr['tag'] .= '<label><input name="popup_opts" type="radio" value="'.$opt['value'].'" />'.$opt['value'].'</label>';
                            }
                        }
            
                        $temp_arr['tag'] .= '</fieldset>';

                        if(isset($innerBlock['attrs']['formBtnLabel'])) {
                            $temp_arr['tag'] .= '<button class="popup__form-btn" disabled>'.$innerBlock['attrs']['formBtnLabel'].'</button>';
                        }

                        $temp_arr['tag'] .= $nonce_fields.'</form>';
                    }else {
                        $temp_arr['tag'] = str_replace(array("\r", "\n"), '', $innerBlock['innerHTML']);
                    }

                    array_push($data['inner'], $temp_arr);
                }
            }else {
                $data['inner'] = null;
            }
        }

        return $data;
    }
}

/**
 * Sets up the custom endpoints.
 * 
 * Used by the front end to fetch the HTML used to set up the popup modal and also 
 * to post back the result submitted by the form. The backend uses them to retrieve
 * the survey results and display them in the editor and to save the page IDs set 
 * within the editor in the post_meta table.
 * 
 * @since 1.0.0
 */
add_action('rest_api_init', 'Mhh\PopupSurvey\FrontEnd\msd_popup_content_route');
function msd_popup_content_route()
{
    //Endpoint for popup content
    register_rest_route(
        'msd/v1', '/popup/(?P<id>\d+)', array(
        'methods' => 'GET',
        'callback' => 'Mhh\PopupSurvey\FrontEnd\msd_popup_content',
        'permission_callback' => function () {
            return true;
        }
        )
    );

    //Endpoint that saves the data submitted by front end form
    register_rest_route(
        'msd/v1', '/popup/form-data', array(
        'methods' => 'POST',
        'callback' => 'Mhh\PopupSurvey\FrontEnd\msd_popup_form_response',
        'permission_callback' => function () {
            return true;
        }
        )
    );

    //Endpoint that stores page ids as popup meta
    register_rest_route(
        'msd/v1', '/popup/pages', array(
        'methods' => 'POST',
        'callback' => 'Mhh\PopupSurvey\FrontEnd\msd_popup_update_meta',
        'permission_callback' => function () {
            return true;
        }
        )
    );

    //Endpoint to retrieve the survey results for the popup post's ID
    register_rest_route(
        'msd/v1', '/popup/results/(?P<id>\d+)', array(
        'methods' => 'GET',
        'callback' => 'Mhh\PopupSurvey\FrontEnd\msd_popup_results',
        'permission_callback' => function () {
            return true;
        }
        )
    );
}

/**
 * Callback function for msd/v1/popup/pages endpoint.
 * 
 * When a popup post is saved an array of page ids, set in the editor, are sent to
 * the msd/v1/popup/pages endpoint. The data is saved to a meta field as a serialized
 * array.
 * 
 * @since 1.0.0
 * 
 * @param array mixed $request request body sent when endpoint is called.
 * 
 * @return WP_REST_Response array Returns array confirming if action was successful or 
 * not.
 */
function msd_popup_update_meta(\WP_REST_Request $request)
{
    global $m_key;

    $params = $request->get_params();
    //array of page ids set in the editor
    $page_ids = json_decode($params['pages']);
    //id of popup post that called the endpoint
    $popup_id = $params['popup_id'];

    update_post_meta($popup_id, $m_key, $page_ids);

    return new \WP_REST_Response(
        [
        'status' => 200,
        'response' => 'Meta fields updated'
        ]
    );
}

/**
 * Callback function for msd/v1/popup/form-data endpoint.
 * 
 * Data sent from the front end form is sent with this endpoint and stored in the 
 * popup post's meta field. The current data is extracted first and the result sent 
 * is added to it before it's reinserted to form the popup survey result. 
 * 
 * @since 1.0.0
 * 
 * @param array mixed $request request body sent when endpoint is called.
 * 
 * @return WP_REST_Response array Returns array confirming if action was successful or 
 * not.
 */
function msd_popup_form_response(\WP_REST_Request $request)
{
    $params = $request->get_params();
    //Front end form data submitted
    $form_opt = $params['form_data'];
    //The ID of the popup post to be updated
    $popup_id = $params['popup_id'];
    $post_meta = get_post_meta($popup_id, 'msd_popup_survey', true);

    if($post_meta) {
        //current stored results
        $saved_data = $post_meta; 
    }else {
        $saved_data = [];
    }

    //create a sanitised array key with the form opt value;
    $form_opt_key = sanitize_key(strtolower($form_opt));

    if(wp_verify_nonce($params['nonce'], 'msd-popup-form') != false) {
        //set to one then check if key exists before incrementing by 1 if so
        $updated_result = 1;

        if(array_key_exists($form_opt_key, $saved_data)) {
            $updated_result = ++$saved_data[$form_opt_key]['result'];
        }else{  
            $saved_data[$form_opt_key] = [];    
            $saved_data[$form_opt_key]['label'] = $form_opt;
        }

        $saved_data[$form_opt_key]['result'] = $updated_result;
        update_post_meta($popup_id, 'msd_popup_survey', $saved_data);
        $response_status = 200;
        $response = 'Update successful';
    }else {
        $response_status = 400;
        $response = 'Incorrect nonce';
    }

    return new \WP_REST_Response(
        [
        'status' => $response_status,
        'response' => $response
        ]
    );
}

/**
 * Callback function for msd/v1/popup/results/id endpoint.
 * 
 * Endpoint callback that fetches popup survey results to display in editor
 * 
 * @since 1.0.0
 * 
 * @param array array integer $params Popup ID for post meta data.
 * 
 * @return array Returns array of popup survey results
 */
function msd_popup_results($params)
{
    //TODO:
    $results = get_post_meta($params['id'], 'msd_popup_survey', true);

    return $results;
}
