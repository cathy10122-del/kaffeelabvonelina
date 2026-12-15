    /* =========================================================================
       SOURCES & USAGE MODAL
    ========================================================================= */
    function openSourcesModal() {
      const modal = document.getElementById('sources-modal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      document.getElementById('sm-close').focus();
    }

    function closeSourcesModal() {
      const modal = document.getElementById('sources-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }
