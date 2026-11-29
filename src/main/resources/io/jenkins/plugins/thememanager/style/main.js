document.addEventListener("DOMContentLoaded", () => {
    const PREVIEW_START_DELAY = 180;
    const PREVIEW_END_DELAY = 100;
    const darkMediaQuery = window.matchMedia?.("(prefers-color-scheme: dark)");
    const themeElement = document.getElementById("theme-manager-theme");
    const initialThemes = themeElement ? JSON.parse(themeElement.text) : null;

    document.querySelectorAll(".app-theme-picker").forEach((picker) => {
        const initialTheme = document.documentElement.dataset.theme;
        let hasEdited = false;
        let previewing = false;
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
        };

        const cancelPreview = (isDark) => {
            clearTimers();
            previewing = false;
            applyTheme(getSelectedTheme(isDark));
        };

        picker.querySelectorAll(".app-theme-picker__input").forEach((input) => {
            input.addEventListener("change", () => {
                hasEdited = true;
                if (!previewing) {
                    applyTheme(getSelectedTheme());
                }
            });
        });

        // Hover preview target: change ".app-theme-picker__item" to ".app-theme-picker__picker"
        // to trigger previews only when hovering the theme thumbnail card instead of the whole item.
        picker.querySelectorAll(".app-theme-picker__item").forEach((target) => {
            const themeKey =
                target.dataset.theme ??
                target.querySelector("[data-theme]")?.dataset.theme;
            if (!themeKey) {
                return;
            }

            target.addEventListener("pointerenter", (e) => {
                if (e.pointerType !== "mouse") {
                    return;
                }
                clearTimers();
                if (previewing) {
                    applyTheme(themeKey);
                } else {
                    startTimer = setTimeout(() => {
                        previewing = true;
                        applyTheme(themeKey);
                    }, PREVIEW_START_DELAY);
                }
            });

            target.addEventListener("pointerleave", (e) => {
                if (e.pointerType !== "mouse") {
                    return;
                }
                clearTimeout(startTimer);
                startTimer = null;
                if (previewing) {
                    endTimer = setTimeout(() => {
                        previewing = false;
                        applyTheme(getSelectedTheme());
                    }, PREVIEW_END_DELAY);
                }
            });
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && (previewing || startTimer !== null)) {
                cancelPreview();
            }
        });

        darkMediaQuery?.addEventListener?.("change", (e) => {
            if (!previewing) {
                applyTheme(getSelectedTheme(e.matches));
            }
        });
    });
});
