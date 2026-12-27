/*jshint esversion: 6 */
// https://civicrm.org/licensing
/**
 * Opens the file manager for the image fields of an event badge layout.
 *
 * CiviCRM opens a page of the CKEditor 4 extension there. This replaces it, so
 * the fields work without that extension.
 */
CRM.$(function($) {
  const options = CRM.vars.ckeditor5BadgeImage;
  // The image formats that the badge PDF can print.
  const mimeTypes = ['image/png', 'image/jpeg', 'image/gif'];

  /**
   * Fill in the image and its default size, as CiviCRM does.
   */
  function setImage(field, url) {
    const id = field.attr('id');
    const img = new Image();
    img.onload = function() {
      const pixelsPerMm = 300 / 25.4;
      $('#width_' + id).val((img.width / pixelsPerMm).toFixed(0));
      $('#height_' + id).val((img.height / pixelsPerMm).toFixed(0));
    };
    img.src = url;
    field.val(url).change();
  }

  /**
   * The form can be in a popup, which takes the focus back from anything outside it.
   */
  function allowFileManagerFocus() {
    const dialog = $.ui.dialog.prototype;
    const allowInteraction = dialog._allowInteraction;
    if (allowInteraction.crmCkeditor5AllowsElFinder) {
      return;
    }
    dialog._allowInteraction = function(event) {
      return $(event.target).closest('.dialogelfinder').length > 0 || allowInteraction.call(this, event);
    };
    dialog._allowInteraction.crmCkeditor5AllowsElFinder = true;
  }

  function openFileManager(event) {
    event.preventDefault();
    const field = $(this);
    CRM.loadScript(options.script).done(function() {
      allowFileManagerFocus();
      $('<div/>').dialogelfinder({
        title: options.title,
        url: options.url,
        // CiviCRM refuses an upload without this header.
        customHeaders: {'X-Requested-With': 'XMLHttpRequest'},
        cssAutoLoad: false,
        useBrowserHistory: false,
        width: '80%',
        destroyOnClose: true,
        onlyMimes: mimeTypes,
        commandsOptions: {getfile: {oncomplete: 'destroy', multiple: false}},
        getFileCallback: function(file, fileManager) {
          setImage(field, fileManager.convAbsUrl(file.url));
        }
      });
    });
  }

  $('#image_1, #image_2').off('click').on('click', openFileManager);
});
