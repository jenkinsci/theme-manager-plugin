document.addEventListener("DOMContentLoaded", () => {
    const PREVIEW_START_DELAY = 180;
    const PREVIEW_END_DELAY = 100;
    const darkMediaQuery = window.matchMedia?.("(prefers-color-scheme: dark)");
    const themeElement = document.getElementById("theme-manager-theme");
    const initialThemes = themeElement ? JSON.parse(themeElement.text) : null;

    document.querySelectorAll(".app-theme-picker").forEach((picker) => {
        const initialTheme = document.documentElement.dataset.theme;
        let hasEdited = false;
        let previewSource = null;
        let pendingSource = null;
        let startTimer = null;
        let endTimer = null;

        const applyTheme = (themeKey) => {
            if (themeKey) {
                document.documentElement.dataset.theme = themeKey;
            }
        };

        const getSelectedTheme = (isDark = Boolean(darkMediaQuery?.matches)) => {
            const role = isDark ? "dark" : "light";
            if (!hasEdited) {
                return initialThemes?.[role] ?? initialTheme;
            }
            const checked = picker.querySelector(
                `.app-theme-picker__input[data-theme-role="${role}"]:checked`,
            );
            return checked?.dataset.theme ?? initialThemes?.[role] ?? initialTheme;
        };

        const clearTimers = () => {
            clearTimeout(startTimer);
            clearTimeout(endTimer);
            startTimer = null;
            endTimer = null;
            pendingSource = null;
        };

        const schedulePreview = (themeKey, source, immediate = false) => {
            if (!themeKey) {
                return;
            }
            clearTimers();
            if (previewSource !== null || immediate) {
                previewSource = source;
                applyTheme(themeKey);
            } else {
                pendingSource = source;
                startTimer = setTimeout(() => {
                    startTimer = null;
                    pendingSource = null;
                    previewSource = source;
                    applyTheme(themeKey);
                }, PREVIEW_START_DELAY);
            }
        };

        const scheduleRestore = (source) => {
            if (pendingSource === source) {
                clearTimeout(startTimer);
                startTimer = null;
                pendingSource = null;
            }
            if (previewSource === source) {
                clearTimeout(endTimer);
                endTimer = setTimeout(() => {
                    endTimer = null;
                    previewSource = null;
                    applyTheme(getSelectedTheme());
                }, PREVIEW_END_DELAY);
            }
        };

        const cancelPreview = (isDark) => {
            clearTimers();
            previewSource = null;
            applyTheme(getSelectedTheme(isDark));
        };

        picker.querySelectorAll(".app-theme-picker__input").forEach((input) => {
            input.addEventListener("focus", () => {
                if (input.matches(":focus-visible")) {
                    schedulePreview(input.dataset.theme, "keyboard");
                }
            });

            input.addEventListener("blur", () => {
                scheduleRestore("keyboard");
            });

            input.addEventListener("change", () => {
                hasEdited = true;
                if (input.matches(":focus-visible")) {
                    schedulePreview(input.dataset.theme, "keyboard", true);
                } else if (previewSource === null) {
                    applyTheme(getSelectedTheme());
                }
            });
        });

        picker.querySelectorAll(".app-theme-picker__item").forEach((target) => {
            const themeKey =
                target.dataset.theme ??
                target.querySelector("[data-theme]")?.dataset.theme;
            if (!themeKey) {
                return;
            }

            target.addEventListener("pointerenter", (e) => {
                if (e.pointerType === "mouse") {
                    schedulePreview(themeKey, "mouse");
                }
            });

            target.addEventListener("pointerleave", (e) => {
                if (e.pointerType === "mouse") {
                    scheduleRestore("mouse");
                }
            });
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && (previewSource !== null || startTimer !== null)) {
                cancelPreview();
            }
        });

        darkMediaQuery?.addEventListener?.("change", (e) => {
            if (previewSource === null) {
                applyTheme(getSelectedTheme(e.matches));
            }
        });
    });
});
