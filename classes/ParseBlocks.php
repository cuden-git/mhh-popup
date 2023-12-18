<?php

declare(strict_types=1);

namespace Mhh\PopupSurvey;

class ParseBlocks
{
    private $restData;
    private $responseData;
    private $popupPost;
    private $nonceFields;
    private $blockName;
    private const NONCE_ACTION = 'msd-popup-form';
    private const NONCE_NAME = 'msd_popup_nonce';

    public function __construct(int $popupId, string $blockName)
    {

        $this->popupPost = get_post($popupId);
        $this->nonceFields = self::createNonce();
        $this->blockName = $blockName;
    }

    /**
     * @return string
     */
    private function createNonce(): string
    {

        return wp_nonce_field(self::NONCE_ACTION, self::NONCE_NAME, true, false);
    }

    /**
     * @return array|null
     */
    private function parseBlockData(): ?array
    {

        if (!$this->popupPost) {
            return null;
        }

        $blocks = parse_blocks($this->popupPost->post_content);
        $this->responseData = [];

        foreach ($blocks as $block) {
            if ($block['blockName'] === $this->blockName) {
                $this->responseData['attrs'] = $block['attrs'];
            }

            $this->processInnerBlock($block, $this->responseData);
        }

        return $this->responseData;
    }

    /**
     * @param array $block
     * @param array &$data
     * @return void|null
     */
    private function processInnerBlock(array $block, array &$data): void
    {

        if (isset($block['innerBlocks'])) {
            foreach ($block['innerBlocks'] as $innerBlock) {
                $tempArr = [];
                $tempArr['type'] = $innerBlock['blockName'];
                $tempArr['attrs'] = $innerBlock['attrs'];

                switch ($innerBlock['blockName']) {
                    case 'mhh/image':
                        $tempArr['tag'] = '<figure data-popup-stay>' .
                        wp_get_attachment_image($innerBlock['attrs']['mediaId'], 'fullsize') .
                        '</figure>';

                        break;

                    case 'mhh/form':
                        $tempArr['tag'] = $this->createFormMarkup($innerBlock);

                        break;
                    default:
                        $tempArr['tag'] = str_replace(["\r", "\n"], '', $innerBlock['innerHTML']);
                }
            }
        } else {
            $data['inner'][] = null;
        }
    }

    /**
     * @param array $innerBlock
     * @return string
     */
    private function createFormMarkup(array $innerBlock): string
    {
        $tag = '<form class="popup__form"><fieldset>';

        if (isset($innerBlock['attrs']['formOpts'])) {
            foreach ($innerBlock['attrs']['formOpts'] as $opt) {
                $tag .= '<label><input name="popup_opts" type="radio" value="' .
                $opt['value'] . '" />' .
                $opt['label'] .
                '</label>';
            }
        }

        $tag .= $this->nonceFields . '</fieldset>';

        return  $tag;
    }

    /**
     * @return array
     */
    public function responseData(): array
    {

        return $this->responseData;
    }
}
