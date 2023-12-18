<?php

declare(strict_types=1);

namespace Mhh\PopupSurvey\Classes;

/**
 * Registers the blocks that will be used as part of the popup survey content
 */
class RegisterPopupBlocks
{
    private $cptName;
    private const BLOCK_NAMES = [
    'mhh/form',
    'mhh/popup',
    'mhh/image',
    ];
    private string $buildPath;
    private string $buildUrl;
    private string $pluginVersion;

    public function __construct(string $cptName, string $pluginVersion)
    {

        $this->cptName = $cptName;
        $this->pluginVersion = $pluginVersion;
        $this->buildPath =  \plugin_dir_path(__DIR__) . 'build/';
        $this->buildUrl =  \plugin_dir_url(__DIR__) . 'build/';

        add_action('init', [$this, 'registerBlocks']);

        add_filter('allowed_block_types_all', [$this, 'allowedBlocks'], 25, 2);

        add_filter(
            'mh.gutenberg.allowed-blocks-list',
            static function ($allowedBlocks) {
                return array_merge(
                    self::BLOCK_NAMES,
                    $allowedBlocks
                );
            }
        );

        add_action('enqueue_block_editor_assets', [$this, 'blockAssets']);
    }

    /**
     * @return void
     */
    public function registerBlocks(): void
    {

        global $pagenow;

        if (\is_admin()) {
            $postType = '';

            if ('post-new.php' === $pagenow && isset($_GET['post_type'])) {
                $postType = sanitize_text_field(wp_unslash($_GET['post_type']));
            } elseif ('post.php' === $pagenow && isset($_GET['post'])) {
                $postType = \get_post((int)$_GET['post'])->post_type;
            }

            if ($postType !== $this->cptName) {
                return;
            }

            \register_block_type($this->buildPath . 'popup');
            \register_block_type($this->buildPath . 'msd-image');
            \register_block_type($this->buildPath . 'msd-form');
        }
    }

    /**
     * @param array $allowedBlocks
     * @param object $editorContext
     * @return array
     */
    public function allowedBlocks($allowedBlocks, object $editorContext): array
    {
        if ($this->cptName !== $editorContext->post->post_type) {
            return [];
        }

        $allowedBlocks = [
        'mhh/image',
        'core/paragraph',
        'core/heading',
        'mhh/popup',
        ];

        return $allowedBlocks;
    }

    /**
     * @return void
     */
    public function blockAssets(): void
    {
        $handle = 'msd-popup-block';
        wp_enqueue_style(
            $handle . 'css',
            $this->buildUrl . 'popup/index.css',
            [],
            $this->pluginVersion
        );
        wp_enqueue_script(
            $handle . 'js',
            $this->buildUrl . 'popup/index.js',
            [],
            $this->pluginVersion,
            true
        );
    }
}
