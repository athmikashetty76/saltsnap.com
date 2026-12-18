<?php
/**
 * Plugin Name: Saltsnap Editorial Revalidation
 * Description: Notifies the Next.js editorial frontend when published CMS content changes.
 * Version: 1.1.0
 */
if (!defined('ABSPATH')) { exit; }
function saltsnap_schedule_revalidation() {
    static $queued = false;
    if ($queued || !defined('SALTSNAP_REVALIDATE_SECRET') || !SALTSNAP_REVALIDATE_SECRET || !defined('SALTSNAP_REVALIDATE_URL')) { return; }
    $queued = true;
    add_action('shutdown', 'saltsnap_send_revalidation');
}
function saltsnap_send_revalidation() {
    if (wp_parse_url(SALTSNAP_REVALIDATE_URL, PHP_URL_SCHEME) !== 'https') { return; }
    $result = wp_remote_post(SALTSNAP_REVALIDATE_URL, array(
        'timeout' => 5,
        'blocking' => false,
        'redirection' => 0,
        'headers' => array('Authorization' => 'Bearer ' . SALTSNAP_REVALIDATE_SECRET, 'Content-Type' => 'application/json'),
        'body' => wp_json_encode(array('source' => 'wordpress')),
    ));
    if (is_wp_error($result)) { error_log('Saltsnap revalidation dispatch failed: ' . $result->get_error_code()); }
}
add_action('wp_after_insert_post', function ($id, $post, $update, $before) {
    if (wp_is_post_revision($id) || wp_is_post_autosave($id)) { return; }
    if (in_array($post->post_type, array('post','page','attachment'), true) && ($post->post_status === 'publish' || ($before && $before->post_status === 'publish') || $post->post_type === 'attachment')) { saltsnap_schedule_revalidation(); }
}, 10, 4);
add_action('deleted_post', function ($id, $post) { if ($post && in_array($post->post_type,array('post','page','attachment'),true)) { saltsnap_schedule_revalidation(); } }, 10, 2);
foreach (array('created_term','edited_term','delete_term','profile_update','comment_post','edit_comment','transition_comment_status','deleted_comment') as $hook) { add_action($hook, 'saltsnap_schedule_revalidation', 10, 0); }

// Category assignments can change independently of a post save (REST, bulk edit, quick edit).
add_action('set_object_terms', function ($object_id, $terms, $tt_ids, $taxonomy) {
    if ($taxonomy === 'category' && get_post_status($object_id) === 'publish') { saltsnap_schedule_revalidation(); }
}, 10, 4);
add_action('deleted_term_relationships', function ($object_id, $tt_ids, $taxonomy) {
    if ($taxonomy === 'category' && get_post_status($object_id) === 'publish') { saltsnap_schedule_revalidation(); }
}, 10, 3);
