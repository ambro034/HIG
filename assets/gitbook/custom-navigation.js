
/* ==========================================================
   BIG BOOK OF COMPLEX GOVERNANCE
   Collapsible Navigation
   ========================================================== */

(function () {

    "use strict";

    const STORAGE_KEY = "bigbook-navigation-collapsed";

    let collapsed = new Set();

    /* Restore previous navigation preferences */

    try {
        collapsed = new Set(
            JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]")
        );
    } catch (error) {
        collapsed = new Set();
    }


    function savePreferences() {

        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify([...collapsed])
            );
        } catch (error) {
            // Navigation still works without local storage.
        }
    }


    function initializeNavigation() {

        const summary = document.querySelector(
            ".book-summary ul.summary"
        );

        if (!summary) return;


        /* Identify numbered navigation entries */

        const entries = Array.from(
            summary.children
        ).filter(item =>
            item.matches(
                "li[data-nav-prefix][class*='nav-level-']"
            )
        );

        if (!entries.length) return;


        /* Identify parent-child relationships */

        const nodes = entries.map(element => ({
            element: element,
            prefix: element.dataset.navPrefix,
            level: Number(element.dataset.navLevel)
        }));


        function isDescendant(child, parent) {

            return child.prefix.startsWith(
                parent.prefix + "."
            );
        }


        const parents = nodes.filter(parent =>
            nodes.some(child =>
                isDescendant(child, parent)
            )
        );


        /* Automatically expand ancestors of active page */

        const active = nodes.find(node =>
            node.element.classList.contains("active")
        );

        if (active) {

            parents.forEach(parent => {

                if (isDescendant(active, parent)) {
                    collapsed.delete(parent.prefix);
                }

            });
        }


        /* Update visibility and arrow indicators */

        function updateNavigation() {

            nodes.forEach(node => {

                const hidden = parents.some(parent =>
                    collapsed.has(parent.prefix) &&
                    isDescendant(node, parent)
                );

                node.element.classList.toggle(
                    "nav-hidden",
                    hidden
                );

            });


            parents.forEach(parent => {

                const button = parent.element.querySelector(
                    ":scope > .nav-toggle"
                );

                if (!button) return;

                const expanded = !collapsed.has(
                    parent.prefix
                );

                button.setAttribute(
                    "aria-expanded",
                    String(expanded)
                );

                button.setAttribute(
                    "aria-label",
                    (expanded ? "Collapse " : "Expand ") +
                    parent.prefix
                );

            });
        }


        /* Add expand/collapse buttons */

        parents.forEach(parent => {

            parent.element.classList.add("nav-parent");

            if (parent.element.querySelector(
                ":scope > .nav-toggle"
            )) return;


            const button = document.createElement("button");

            button.type = "button";
            button.className = "nav-toggle";

            button.addEventListener("click", function (event) {

                event.preventDefault();
                event.stopPropagation();

                if (collapsed.has(parent.prefix)) {

                    collapsed.delete(parent.prefix);

                } else {

                    collapsed.add(parent.prefix);

                }

                savePreferences();
                updateNavigation();

            });


            parent.element.prepend(button);

        });


        /* Align entries without children */

        nodes.forEach(node => {

            if (!parents.includes(node)) {
                node.element.classList.add("nav-leaf");
            }

        });


        updateNavigation();
        savePreferences();

    }


    /* Initialize on standard page loads */

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initializeNavigation
        );

    } else {

        initializeNavigation();

    }


    /* Reinitialize after GitBook page navigation */

    if (typeof gitbook !== "undefined" && gitbook.events) {

        gitbook.events.bind(
            "page.change",
            initializeNavigation
        );

    }

})();
