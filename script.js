document.addEventListener('DOMContentLoaded', function() {
    // Inizializzazione DataTable (Richiede jQuery)
    const table = $('#quotationsTable').DataTable({
        paging: false,
        searching: true,
        info: false,
        ordering: false,
        dom: 'lrt',
        language: {
            zeroRecords: 'No simulations match your filter <a href="#" id="clearZeroRecords" class="text-decoration-none ms-3">Clear filter</a>'
        },
        drawCallback: function(settings) {
            const info = settings.oInstance.api().page.info();
            document.getElementById('tableInfo').textContent = `${info.recordsDisplay} of ${info.recordsTotal} records shown`;
        }
    });

    // Helper Stato Filtri (Vanilla JS)
    function toggleFilterState(container, active) {
        const reset = container.querySelector('.bi-x-lg');
        if (active) {
            container.classList.add('state-selected');
            container.classList.remove('state-placeholder');
            reset.classList.remove('d-none');
        } else {
            container.classList.remove('state-selected');
            container.classList.add('state-placeholder');
            reset.classList.add('d-none');
        }
    }

    // Filtro Utenti (Vanilla JS)
    const userFilter = document.getElementById('userFilter');
    userFilter.querySelectorAll('.dropdown-item').forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const container = this.closest('.dropdown');
            const val = this.getAttribute('data-value');
            const label = this.getAttribute('data-label');

            document.getElementById('selectedUserText').textContent = label;
            container.querySelectorAll('.dropdown-item').forEach(i => i.classList.remove('active'));
            this.classList.add('active');

            toggleFilterState(container, val !== "");
            table.column(3).search(val).draw();
        });
    });

    document.getElementById('resetUserBtn').addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        document.getElementById('selectedUserText').textContent = "Created by";
        userFilter.querySelectorAll('.dropdown-item').forEach(i => i.classList.remove('active'));
        userFilter.querySelector('.dropdown-item[data-value=""]').classList.add('active');
        toggleFilterState(userFilter, false);
        table.column(3).search("").draw();
    });

    // Filtro Data (Vanilla JS)
    const dateFilter = document.getElementById('dateFilter');
    dateFilter.querySelectorAll('.dropdown-item').forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const container = this.closest('.dropdown');
            const val = this.getAttribute('data-value');
            const label = this.getAttribute('data-label');

            document.getElementById('selectedDateText').textContent = label;
            container.querySelectorAll('.dropdown-item').forEach(i => i.classList.remove('active'));
            this.classList.add('active');

            toggleFilterState(container, val !== "");
            table.column(4).search(val).draw();
        });
    });

    document.getElementById('resetDateBtn').addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        document.getElementById('selectedDateText').textContent = "Data";
        dateFilter.querySelectorAll('.dropdown-item').forEach(i => i.classList.remove('active'));
        dateFilter.querySelector('.dropdown-item[data-value=""]').classList.add('active');
        toggleFilterState(dateFilter, false);
        table.column(4).search("").draw();
    });

    // Full Search (Vanilla JS)
    const searchInput = document.querySelector('.search-input');
    const resetSearchIcon = document.getElementById('resetSearchIcon');
    const searchInfo = document.getElementById('searchInfo');
    const searchText = document.getElementById('searchText');

    searchInput.addEventListener('input', function() {
        const val = this.value;
        table.search(val).draw();

        if (val && val.length > 0) {
            resetSearchIcon.classList.remove('d-none');
            searchInfo.classList.remove('d-none');
            searchText.textContent = val;
        } else {
            resetSearchIcon.classList.add('d-none');
            searchInfo.classList.add('d-none');
        }
    });

    // Reset Ricerca (Delegazione Eventi)
    document.addEventListener('click', function(e) {
        if (e.target.closest('#clearSearch') || e.target.closest('#clearZeroRecords') || e.target.closest('#resetSearchIcon')) {
            e.preventDefault();
            searchInput.value = '';
            table.search('').draw();
            resetSearchIcon.classList.add('d-none');
            searchInfo.classList.add('d-none');
        }
    });

    // Fix per il tasto X: disabilita il dropdown quando il cursore è sopra la X
    document.querySelectorAll('.bi-x-lg').forEach(icon => {
        icon.addEventListener('mouseenter', function() {
            const toggle = this.closest('.dropdown-toggle');
            if(toggle) toggle.dataset.bsToggle = "";
        });
        icon.addEventListener('mouseleave', function() {
            const toggle = this.closest('.dropdown-toggle');
            if(toggle) toggle.dataset.bsToggle = "dropdown";
        });
    });
});
