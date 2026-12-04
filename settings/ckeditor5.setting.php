<?php

return [
  'ckeditor5_load_content_styles' => [
    'group_name' => 'CKEditor 5',
    'name' => 'ckeditor5_load_content_styles',
    'type' => 'Boolean',
    'default' => TRUE,
    'add' => '1.9.3',
    'is_domain' => 1,
    'is_contact' => 0,
    'title' => 'Load CKEditor 5 content styles',
    'description' => 'Load CKEditor 5 presentation styles through the CiviCRM asset loader on every CiviCRM page.',
  ],
  'ckeditor5_presets' => [
    'group_name' => 'CKEditor 5',
    'name' => 'ckeditor5_presets',
    'type' => 'Array',
    'default' => [],
    'add' => '1.8',
    'is_domain' => 1,
    'is_contact' => 0,
    'title' => 'CKEditor 5 presets',
  ],
];
