<?php

declare(strict_types=1);

namespace Mhh\PopupSurvey\Classes;

use Mhh\PopupSurvey\ParseBlocks as ParseBlocks;

/**
 * Sets up the endpoints for retrieving and sending plugin data
 */
class Endpoints
{
    private const ROUTE_NAMESPACE = 'msd/v1';
    private const ROUTE_PRE = '\/popup,/';
    private const ROUTES = [
    ['route' => '(?P<id>\d+)', 'name' => 'popup', 'method' => 'GET'],
    ['route' => 'form-data', 'name' => 'formData', 'method' => 'POST'],
    ['route' => 'pages', 'name' => 'pages', 'method' => 'POST'],
    ['route' => 'results/(?P<id>\d+)', 'name' => 'results', 'method' => 'GET'],
    ];

    public function __construct()
    {

        add_action('rest_api_init', [$this, 'registerRoutes']);
    }

    /**
     * @return void
     */
    public function registerRoutes(): void
    {

        foreach (self::ROUTES as $route) {
            if (isset($route['route']) && isset($route['method'])) {
                register_rest_route(
                    self::ROUTE_NAMESPACE,
                    self::ROUTE_PRE . $route['route'],
                    [
                    'methods' => $route['method'],
                    'callback' => [$this, $route['name'] . 'Cb'],
                    'permission_callback' => static function () {
                        return true;
                    },
                    ]
                );
            }
        }
    }

    /**
     * Callback function for msd/v1/popup/form-data endpoint.
     * 
     * Data sent from the front end form is sent with this endpoint and stored in the 
     * popup post's meta field. The current data is extracted first and the result sent 
     * is added to it before it's reinserted to form the popup survey result.
     * 
     * @param WP_REST_Request $request
     * @return WP_REST_Response
     */
    private function formDataCb(\WP_REST_Request $request): \WP_REST_Response
    {

        $params = $request->get_params();
        //Front end form data submitted
        $formOpt = $params['form_data'];
        //The ID of the popup post to be updated
        $popupId = $params['popup_id'];
        $postMeta = get_post_meta($popupId, 'msd_popup_survey', true);
        $savedData = [];
        if ($postMeta) {
            //current stored results
            $savedData = $postMeta;
        }

      //create a sanitised array key with the form opt value;
        $formOptKey = sanitize_key(strtolower($formOpt));

        if (wp_verify_nonce($params['nonce'], 'msd-popup-form') !== false) {
            //set to one then check if key exists before incrementing by 1 if so
            $updatedResult = 1;

            if (array_key_exists($formOptKey, $savedData)) {
                $updatedResult = ++$savedData[$formOptKey]['result'];
            } else {
                $savedData[$formOptKey] = [];
                $savedData[$formOptKey]['label'] = $formOpt;
            }

            $savedData[$formOptKey]['result'] = $updatedResult;
            update_post_meta($popupId, 'msd_popup_survey', $savedData);
            $responseStatus = 200;
            $response = 'Update successful';
        } else {
            $responseStatus = 400;
            $response = 'Incorrect nonce';
        }

        return new \WP_REST_Response(
            [
            'status' => $responseStatus,
            'response' => $response,
            ]
        );
    }

    /**
     * Callback function for msd/v1/popup/results/id endpoint.
     * 
     * Endpoint callback that fetches popup survey results to display in editor
     * 
     * @param WP_REST_Request
     * @return array
     */
    private function resultsCb(\WP_REST_Request $request): array
    {

        $results = get_post_meta($request['id'], 'msd_popup_survey', true);

        return $results;
    }

    /**
     * Callback function for msd/v1/popup/pages endpoint.
     * 
     * When a popup post is saved an array of page ids, set in the editor, are sent to
     * the msd/v1/popup/pages endpoint. The data is saved to a meta field as a serialized
     * array.
     * 
     * @param WP_REST_Request $request
     * @return WP_REST_Response
     */
    private function pagesCb(\WP_REST_Request $request): \WP_REST_Response
    {

        $params = $request->get_params();
      //array of page ids set in the editor
        $pageIds = json_decode($params['pages']);
      //id of popup post that called the endpoint
        $popupId = $params['popup_id'];

        update_post_meta($popupId, META_KEY, $pageIds);

        return new \WP_REST_Response(
            [
            'status' => 200,
            'response' => __('Meta fields updated'),
            ]
        );
    }

    /**
     * Callback function for msd/v1/popup/id endpoint.
     * 
     * Parses blocks data and prepares the content, as HTML, for use in the front end
     * 
     * @param array $params
     * @return array
     */
    private function popupCB(array $params): array
    {

        $parsedBlocks = new ParseBlocks($params['id'], POPUP_BLOCKNAME);

        return $parsedBlocks->responseData();
    }
}
