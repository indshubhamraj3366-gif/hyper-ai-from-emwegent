{
  "project": {
    "name": "Hyper AI",
    "app_type": "mobile-first React SPA (PWA-feel)",
    "design_personality": [
      "premium hacker/AI tool",
      "OLED-friendly dark",
      "fast glanceable",
      "terminal-luxe (amber + graphite)",
      "performance-first (low-end Android)"
    ],
    "north_star": "The ODD/EVEN prediction card is the hero: instantly readable, feels alive (countdown urgency + subtle pulse), never reveals internal logic."
  },

  "brand_attributes": {
    "tone": ["confident", "minimal", "high-stakes", "trustworthy"],
    "visual_metaphors": [
      "command center",
      "signal scanning",
      "countdown urgency",
      "gold foil on carbon fiber"
    ]
  },

  "design_tokens": {
    "notes": [
      "Use CSS variables (HSL) to drive shadcn tokens. Default shadcn tokens currently are light; switch to a custom dark system.",
      "Avoid heavy blur on large surfaces; prefer subtle borders + noise + small highlights.",
      "Animations must be transform/opacity only for GPU compositing."
    ],

    "css_custom_properties": {
      "apply_in": "/app/frontend/src/index.css (replace :root and .dark tokens)",
      "palette": {
        "--background": "220 18% 6%",
        "--foreground": "210 20% 96%",

        "--card": "220 18% 8%",
        "--card-foreground": "210 20% 96%",

        "--popover": "220 18% 8%",
        "--popover-foreground": "210 20% 96%",

        "--primary": "42 92% 56%",
        "--primary-foreground": "220 18% 8%",

        "--secondary": "220 14% 14%",
        "--secondary-foreground": "210 20% 96%",

        "--muted": "220 14% 12%",
        "--muted-foreground": "215 12% 70%",

        "--accent": "42 70% 18%",
        "--accent-foreground": "42 92% 56%",

        "--destructive": "0 72% 52%",
        "--destructive-foreground": "210 20% 96%",

        "--border": "220 14% 18%",
        "--input": "220 14% 18%",
        "--ring": "42 92% 56%",

        "--radius": "0.9rem",

        "--chart-1": "42 92% 56%",
        "--chart-2": "160 60% 45%",
        "--chart-3": "200 70% 50%",
        "--chart-4": "0 72% 52%",
        "--chart-5": "280 65% 60%"
      },

      "semantic_extensions": {
        "usage": "Add these as extra CSS vars (not shadcn defaults) for consistent UI states.",
        "--surface-0": "220 18% 6%",
        "--surface-1": "220 18% 8%",
        "--surface-2": "220 16% 10%",
        "--surface-3": "220 14% 12%",

        "--text-1": "210 20% 96%",
        "--text-2": "215 14% 78%",
        "--text-3": "215 10% 62%",

        "--gold": "42 92% 56%",
        "--gold-2": "38 85% 48%",
        "--gold-dim": "42 70% 18%",

        "--success": "152 55% 46%",
        "--warning": "42 92% 56%",
        "--danger": "0 72% 52%",
        "--info": "200 70% 50%",

        "--shadow-soft": "0 0% 0% / 0.35",
        "--shadow-hard": "0 0% 0% / 0.55"
      },

      "gradients_and_textures": {
        "rules": [
          "Gradients only as section backgrounds / decorative overlays; never on text-heavy cards.",
          "Keep gradient coverage < 20% viewport.",
          "No saturated purple/pink/blue gradients."
        ],
        "allowed_gradients": {
          "hero-top-sheen": "radial-gradient(1200px 600px at 20% -10%, hsla(42,92%,56%,0.18), transparent 55%), radial-gradient(900px 500px at 90% 0%, hsla(200,70%,50%,0.10), transparent 60%)",
          "beat-stage-vignette": "radial-gradient(900px 600px at 50% 40%, hsla(42,92%,56%,0.10), transparent 60%), radial-gradient(1200px 800px at 50% 120%, hsla(0,0%,0%,0.65), hsla(0,0%,0%,0.95))"
        },
        "noise_overlay_css": "background-image: url('data:image/svg+xml;utf8,<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"120\" height=\"120\"><filter id=\"n\"><feTurbulence type=\"fractalNoise\" baseFrequency=\"0.9\" numOctaves=\"2\" stitchTiles=\"stitch\"/></filter><rect width=\"120\" height=\"120\" filter=\"url(%23n)\" opacity=\"0.12\"/></svg>');"
      },

      "spacing": {
        "principle": "Use 2–3x more spacing than feels comfortable; prioritize thumb reach and scanability.",
        "container": {
          "mobile_padding": "px-4",
          "tablet_padding": "sm:px-6",
          "desktop_padding": "lg:px-8",
          "max_width": "max-w-xl (mobile-first), max-w-3xl for tablet pages"
        },
        "section_gaps": {
          "stack": "space-y-4 sm:space-y-6",
          "cards": "gap-3 sm:gap-4"
        }
      },

      "radii_and_shadows": {
        "radii": {
          "card": "rounded-2xl",
          "chip": "rounded-full",
          "bottom_nav": "rounded-t-2xl",
          "injector": "rounded-2xl"
        },
        "shadows": {
          "rule": "Avoid large blurred shadows; use subtle elevation + border.",
          "card": "shadow-[0_10px_30px_rgba(0,0,0,0.35)]",
          "floating": "shadow-[0_18px_50px_rgba(0,0,0,0.55)]"
        },
        "borders": {
          "default": "border border-white/10",
          "active": "border border-[hsl(var(--gold))]/35"
        }
      }
    }
  },

  "typography": {
    "google_fonts": {
      "heading": {
        "family": "Space Grotesk",
        "weights": [500, 600, 700],
        "why": "Tech-premium, compact numerals for timers, modern without feeling generic."
      },
      "body": {
        "family": "IBM Plex Sans",
        "weights": [400, 500, 600],
        "why": "Highly readable on low-end Android, neutral terminal vibe."
      },
      "numeric": {
        "family": "IBM Plex Mono",
        "weights": [500, 600],
        "usage": "Period IDs, countdown seconds, small telemetry labels."
      }
    },
    "tailwind_mapping": {
      "implementation": "Set in index.css: body uses IBM Plex Sans; headings use Space Grotesk via utility class (e.g., font-heading). Add font families in tailwind.config if present; otherwise use CSS classes.",
      "scale": {
        "h1": "text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight",
        "h2": "text-base md:text-lg text-[hsl(var(--text-2))]",
        "body": "text-sm sm:text-base leading-relaxed text-[hsl(var(--text-2))]",
        "small": "text-xs text-[hsl(var(--text-3))]",
        "mono": "font-mono text-xs tracking-wide"
      }
    }
  },

  "layout_system": {
    "global_structure": {
      "pattern": "Top status + hero prediction + supporting lists; bottom nav fixed.",
      "mobile_first": true,
      "safe_areas": "Use pb-[calc(88px+env(safe-area-inset-bottom))] for pages with bottom nav."
    },
    "grids": {
      "dashboard": "Single column; use bento-like subcards (2-up only on >=sm).",
      "history": "Sticky stats header + scroll list.",
      "music": "Beat stage full-bleed background + floating controls card.",
      "game": "Full-screen iframe with overlay injector; minimal chrome."
    }
  },

  "components": {
    "component_path": {
      "shadcn_primary": "/app/frontend/src/components/ui",
      "use_components": [
        { "name": "Button", "path": "button.jsx" },
        { "name": "Card", "path": "card.jsx" },
        { "name": "Badge", "path": "badge.jsx" },
        { "name": "Tabs", "path": "tabs.jsx" },
        { "name": "Progress", "path": "progress.jsx" },
        { "name": "Sheet", "path": "sheet.jsx" },
        { "name": "Drawer", "path": "drawer.jsx" },
        { "name": "Dialog", "path": "dialog.jsx" },
        { "name": "Input", "path": "input.jsx" },
        { "name": "Switch", "path": "switch.jsx" },
        { "name": "ScrollArea", "path": "scroll-area.jsx" },
        { "name": "Separator", "path": "separator.jsx" },
        { "name": "Tooltip", "path": "tooltip.jsx" },
        { "name": "Sonner", "path": "sonner.jsx" }
      ]
    },

    "custom_components_to_build": [
      {
        "name": "BottomNav",
        "purpose": "Android-style thumb nav with active amber indicator.",
        "notes": "Use lucide-react icons; min hit target 44px; fixed bottom with safe-area padding.",
        "data_testids": [
          "bottom-nav-dashboard",
          "bottom-nav-history",
          "bottom-nav-game",
          "bottom-nav-music",
          "bottom-nav-profile"
        ]
      },
      {
        "name": "PredictionHeroCard",
        "purpose": "Large ODD/EVEN display + countdown ring + period.",
        "visual": "Carbon card with amber edge glow; subtle pulse when <=10s.",
        "data_testids": [
          "prediction-hero-card",
          "prediction-value",
          "current-period",
          "countdown-timer"
        ]
      },
      {
        "name": "CountdownRing",
        "purpose": "SVG ring (stroke-dashoffset) driven by remaining seconds.",
        "performance": "Update once per second; animate stroke via CSS transition; avoid per-frame JS.",
        "data_testids": ["countdown-ring"]
      },
      {
        "name": "LiveResultsFeed",
        "purpose": "Last ~20 results list with dice, sum, odd/even chips.",
        "performance": "Virtualize only if needed; otherwise keep DOM small (20 rows).",
        "data_testids": ["live-results-feed"]
      },
      {
        "name": "HistoryList",
        "purpose": "Prediction history with WIN/LOSE/PENDING badges + stats header.",
        "data_testids": ["history-list", "history-clear-button"]
      },
      {
        "name": "ConnectionBanner",
        "purpose": "Offline/connecting banner; non-blocking.",
        "data_testids": ["connection-status-banner"]
      },
      {
        "name": "FloatingInjector",
        "purpose": "Draggable overlay widget over iframe: period + timer + prediction + mini controls.",
        "interaction": "Drag handle; collapse/expand; snap to edges on release.",
        "data_testids": [
          "floating-injector",
          "injector-collapse-button",
          "injector-drag-handle",
          "injector-prediction"
        ]
      },
      {
        "name": "YouTubeMiniPlayer",
        "purpose": "Floating mini player persists across routes.",
        "data_testids": [
          "youtube-mini-player",
          "youtube-url-input",
          "youtube-play-button",
          "youtube-pause-button"
        ]
      },
      {
        "name": "BeatSyncStage",
        "purpose": "Full-screen visual stage pulsing to beat (lightweight).",
        "approach": "CSS-driven pulses + optional WebAudio amplitude sampling at ~20–30fps max; respect reduced motion.",
        "data_testids": ["beat-sync-stage"]
      }
    ],

    "component_styles": {
      "buttons": {
        "variants": {
          "primary": "bg-[hsl(var(--gold))] text-[hsl(var(--primary-foreground))] hover:bg-[hsl(var(--gold-2))] active:scale-[0.98]",
          "secondary": "bg-white/5 text-[hsl(var(--text-1))] border border-white/10 hover:bg-white/8",
          "ghost": "bg-transparent text-[hsl(var(--text-2))] hover:bg-white/5"
        },
        "sizes": {
          "sm": "h-9 px-3 text-sm",
          "md": "h-11 px-4 text-sm",
          "lg": "h-12 px-5 text-base"
        },
        "focus": "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))] focus-visible:ring-offset-2 focus-visible:ring-offset-[hsl(var(--background))]"
      },

      "badges": {
        "win": "bg-[hsl(var(--success))]/15 text-[hsl(var(--success))] border border-[hsl(var(--success))]/25",
        "lose": "bg-[hsl(var(--danger))]/15 text-[hsl(var(--danger))] border border-[hsl(var(--danger))]/25",
        "pending": "bg-[hsl(var(--warning))]/12 text-[hsl(var(--warning))] border border-[hsl(var(--warning))]/25"
      },

      "cards": {
        "base": "rounded-2xl border border-white/10 bg-[hsl(var(--card))]",
        "hero": "relative overflow-hidden rounded-3xl border border-[hsl(var(--gold))]/25 bg-[hsl(var(--surface-1))]",
        "hero_overlay": "before:content-[''] before:absolute before:inset-0 before:bg-[radial-gradient(800px_300px_at_20%_0%,rgba(255,196,61,0.14),transparent_60%)] before:pointer-events-none"
      }
    }
  },

  "motion_and_microinteractions": {
    "principles": [
      "Only animate transform/opacity/filter: none (avoid blur).",
      "Prefer CSS keyframes; keep durations short; avoid infinite animations except subtle ambient (very low amplitude).",
      "Respect prefers-reduced-motion and in-app Reduced Motion toggle."
    ],
    "durations": {
      "fast": "120ms",
      "base": "180ms",
      "slow": "260ms"
    },
    "easings": {
      "standard": "cubic-bezier(0.2, 0.8, 0.2, 1)",
      "snappy": "cubic-bezier(0.2, 1, 0.2, 1)"
    },
    "key_animations": {
      "hero_idle": {
        "css": "@keyframes hyperPulse { 0%,100%{ transform: translateZ(0) scale(1); } 50%{ transform: translateZ(0) scale(1.01);} }",
        "usage": "Apply only when countdown > 10s and reduced motion is off; keep subtle."
      },
      "urgent": {
        "css": "@keyframes hyperUrgent { 0%,100%{ transform: translateZ(0) scale(1);} 50%{ transform: translateZ(0) scale(1.02);} }",
        "usage": "When <=10s, increase pulse slightly + change ring color to amber solid."
      },
      "nav_active": {
        "css": "Use translateY(-1px) + opacity for active indicator; no layout shifts."
      }
    },
    "scroll": {
      "rule": "No parallax that requires scroll listeners on low-end devices. If needed, use CSS background-attachment: fixed sparingly (often janky on Android)."
    }
  },

  "performance_rules": {
    "must_do": [
      "Keep DOM small on Dashboard (cap lists to 20).",
      "Polling every 2s: update only changed rows; avoid re-rendering entire page.",
      "Use requestAnimationFrame only for drag interactions; otherwise timers update at 1Hz.",
      "Avoid backdrop-blur on large containers; if used, restrict to small floating injector header only."
    ],
    "css_rules": [
      "Never use transition: all.",
      "Use will-change: transform only on elements that animate (injector, hero pulse).",
      "Prefer border + subtle highlight over heavy shadows."
    ]
  },

  "page_blueprints": {
    "dashboard": {
      "sections": [
        "Top status row: Hyper AI wordmark + connection dot + accuracy chip",
        "PredictionHeroCard: ODD/EVEN + CountdownRing + period",
        "LiveResultsFeed: last 20 results",
        "Quick actions: Game, Music"
      ]
    },
    "history": {
      "sections": [
        "Stats header card (wins/losses/win rate)",
        "HistoryList with badges",
        "Clear history (destructive confirm dialog)"
      ]
    },
    "game": {
      "sections": [
        "URL input card + validate button",
        "Full-screen iframe",
        "FloatingInjector overlay + exit control"
      ]
    },
    "music": {
      "sections": [
        "YouTube URL input + controls",
        "BeatSyncStage full-bleed",
        "Mini player persists across routes"
      ]
    },
    "profile": {
      "sections": [
        "Brand card + version",
        "Preferences: reduced motion, battery saver, sound",
        "Storage reset + stats"
      ]
    }
  },

  "accessibility": {
    "requirements": [
      "WCAG AA contrast: use text-1/text-2 vars; avoid low-contrast gray on charcoal.",
      "Focus rings must be visible (amber ring).",
      "Touch targets >= 44px.",
      "Reduced motion: disable pulses/beat stage intensity; keep functional timers."
    ]
  },

  "data_testid_conventions": {
    "rule": "All interactive and key informational elements MUST include data-testid in kebab-case describing role.",
    "examples": [
      "data-testid=\"prediction-value\"",
      "data-testid=\"game-url-submit-button\"",
      "data-testid=\"music-play-toggle-button\"",
      "data-testid=\"history-clear-button\"",
      "data-testid=\"injector-collapse-button\""
    ]
  },

  "image_urls": {
    "backgrounds": [
      {
        "category": "beat-stage",
        "description": "Optional subtle gold particle background for Beat Sync stage (use as low-opacity overlay; ensure it doesn't reduce readability).",
        "url": "https://images.unsplash.com/photo-1703100837481-d2f2cdb1d85e?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Njl8MHwxfHNlYXJjaHwxfHxkYXJrJTIwYWJzdHJhY3QlMjBnb2xkJTIwcGFydGljbGVzJTIwYmFja2dyb3VuZHxlbnwwfHx8YmxhY2t8MTc4Mjk1OTYyOHww&ixlib=rb-4.1.0&q=85"
      },
      {
        "category": "beat-stage",
        "description": "Alternative particle swirl background; use sparingly (opacity 0.08–0.14).",
        "url": "https://images.unsplash.com/photo-1703100829591-7c7ea3a01f94?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Njl8MHwxfHNlYXJjaHwzfHxkYXJrJTIwYWJzdHJhY3QlMjBnb2xkJTIwcGFydGljbGVzJTIwYmFja2dyb3VuZHxlbnwwfHx8YmxhY2t8MTc4Mjk1OTYyOHww&ixlib=rb-4.1.0&q=85"
      }
    ]
  },

  "libraries": {
    "recommended": [
      {
        "name": "lucide-react",
        "why": "Icons for bottom nav + controls (already typical in shadcn setups).",
        "usage": "Use icons with strokeWidth=2; size 20–22 for nav."
      },
      {
        "name": "framer-motion (optional)",
        "why": "Only for route/page transitions and injector expand/collapse; keep usage minimal.",
        "rule": "If used, animate opacity/transform only; disable on reduced motion."
      }
    ],
    "beat_sync_implementation": {
      "preferred": "Web Audio API amplitude sampling + CSS variables",
      "scaffold": {
        "js": "// Pseudocode: sample analyser.getByteFrequencyData at 20-30fps max\n// compute energy (bass band) -> set CSS var --beat (0..1) on stage element\n// CSS uses transform: scale(calc(1 + var(--beat)*0.06)) and opacity changes\n// Respect reduced motion: clamp --beat to 0.15 or disable loop"
      }
    }
  },

  "instructions_to_main_agent": [
    "Replace shadcn token values in /app/frontend/src/index.css with the provided dark + amber system; ensure body background is dark by default.",
    "Remove any centered layout defaults (do not use .App { text-align:center }).",
    "Build PredictionHeroCard as the visual anchor: large ODD/EVEN text, countdown ring, period label in mono.",
    "Implement CountdownRing with SVG stroke-dashoffset; update once per second; add urgent pulse <=10s.",
    "Bottom nav: fixed, thumb-friendly, 5 items; active indicator uses amber; include data-testid on each nav item.",
    "Floating Injector: draggable overlay with snap-to-edge; keep it lightweight; only transform translate3d for movement.",
    "Beat Sync stage: avoid heavy canvas; prefer CSS pulses + optional low-rate WebAudio sampling; provide reduced motion toggle.",
    "All interactive and key informational elements must include data-testid (kebab-case)."
  ],

  "appendix_general_ui_ux_design_guidelines": "<General UI UX Design Guidelines>\n    - You must **not** apply universal transition. Eg: `transition: all`. This results in breaking transforms. Always add transitions for specific interactive elements like button, input excluding transforms\n    - You must **not** center align the app container, ie do not add `.App { text-align: center; }` in the css file. This disrupts the human natural reading flow of text\n   - NEVER: use AI assistant Emoji characters like`🤖🧠💭💡🔮🎯📚🎭🎬🎪🎉🎊🎁🎀🎂🍰🎈🎨🎰💰💵💳🏦💎🪙💸🤑📊📈📉💹🔢🏆🥇 etc for icons. Always use **FontAwesome cdn** or **lucid-react** library already installed in the package.json\n\n **GRADIENT RESTRICTION RULE**\nNEVER use dark/saturated gradient combos (e.g., purple/pink) on any UI element.  Prohibited gradients: blue-500 to purple 600, purple 500 to pink-500, green-500 to blue-500, red to pink etc\nNEVER use dark gradients for logo, testimonial, footer etc\nNEVER let gradients cover more than 20% of the viewport.\nNEVER apply gradients to text-heavy content or reading areas.\nNEVER use gradients on small UI elements (<100px width).\nNEVER stack multiple gradient layers in the same viewport.\n\n**ENFORCEMENT RULE:**\n    • Id gradient area exceeds 20% of viewport OR affects readability, **THEN** use solid colors\n\n**How and where to use:**\n   • Section backgrounds (not content backgrounds)\n   • Hero section header content. Eg: dark to light to dark color\n   • Decorative overlays and accent elements only\n   • Hero section with 2-3 mild color\n   • Gradients creation can be done for any angle say horizontal, vertical or diagonal\n\n- For AI chat, voice application, **do not use purple color. Use color like light green, ocean blue, peach orange etc**\n\n</Font Guidelines>\n\n- Every interaction needs micro-animations - hover states, transitions, parallax effects, and entrance animations. Static = dead. \n   \n- Use 2-3x more spacing than feels comfortable. Cramped designs look cheap.\n\n- Subtle grain textures, noise overlays, custom cursors, selection states, and loading animations: separates good from extraordinary.\n   \n- Before generating UI, infer the visual style from the problem statement (palette, contrast, mood, motion) and immediately instantiate it by setting global design tokens (primary, secondary/accent, background, foreground, ring, state colors), rather than relying on any library defaults. Don't make the background dark as a default step, always understand problem first and define colors accordingly\n    Eg: - if it implies playful/energetic, choose a colorful scheme\n           - if it implies monochrome/minimal, choose a black–white/neutral scheme\n\n**Component Reuse:**\n\t- Prioritize using pre-existing components from src/components/ui when applicable\n\t- Create new components that match the style and conventions of existing components when needed\n\t- Examine existing components to understand the project's component patterns before creating new ones\n\n**IMPORTANT**: Do not use HTML based component like dropdown, calendar, toast etc. You **MUST** always use `/app/frontend/src/components/ui/ ` only as a primary components as these are modern and stylish component\n\n**Best Practices:**\n\t- Use Shadcn/UI as the primary component library for consistency and accessibility\n\t- Import path: ./components/[component-name]\n\n**Export Conventions:**\n\t- Components MUST use named exports (export const ComponentName = ...)\n\t- Pages MUST use default exports (export default function PageName() {...})\n\n**Toasts:**\n  - Use `sonner` for toasts\"\n  - Sonner component are located in `/app/src/components/ui/sonner.tsx`\n\nUse 2–4 color gradients, subtle textures/noise overlays, or CSS-based noise to avoid flat visuals.\n</General UI UX Design Guidelines>"
}
