# Graph Report - Soodoh UI  (2026-09-18)

## Corpus Check
- Corpus is ~38,900 words - fits in a single context window. You may not need a graph.

## Summary
- 276 nodes · 446 edges · 22 communities (11 shown, 11 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 13 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- WebGL Gradient Shimmer Renderer
- Package Dependencies & Configuration
- Demo App UI State
- CI/CD & Documentation Architecture
- Deno Runtime Configuration
- Component Types & Interfaces
- TypeScript Compiler Configuration
- Reasoning & Thought Display
- Composer & Action Approval
- Dropdown Selection Controls
- Memory & Status Badges
- Index Generation Script
- Brand Identity & Visual Assets
- Activity Timeline & Sources
- Tab Navigation Component
- Badge Component Specification
- Logo Component Specification
- Workspace Package Management

## God Nodes (most connected - your core abstractions)
1. `[]` - 25 edges
2. `compilerOptions` - 14 edges
3. `createGradientShimmerRenderer()` - 7 edges
4. `Soodoh UI` - 7 edges
5. `fmt` - 6 edges
6. `scripts` - 6 edges
7. `updateSpeedUpAnimation()` - 6 edges
8. `Specialized AI Research Suite` - 6 edges
9. `clamp()` - 5 edges
10. `parseCssColorValue()` - 4 edges

## Surprising Connections (you probably didn't know these)
- `WebGL Gradient Shimmer Backdrop` --semantically_similar_to--> `GradientShimmer Component`  [INFERRED] [semantically similar]
  README.md → docs/api.md
- `Publish Package Job` --references--> `Soodoh UI`  [INFERRED]
  .github/workflows/publish.yml → README.md
- `HTML Demo Entry Point` --references--> `Soodoh UI`  [INFERRED]
  index.html → README.md
- `Specialized AI Research Suite` --conceptually_related_to--> `CitationChip Component`  [INFERRED]
  README.md → docs/api.md
- `Specialized AI Research Suite` --conceptually_related_to--> `PromptInput Component`  [INFERRED]
  README.md → docs/api.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **AI Research Suite Components** — docs_api_promptinput, docs_api_reasoningaccordion, docs_api_citationchip, docs_api_toolcallcard, docs_api_researchcard [EXTRACTED 1.00]
- **Automated Publish and Release Pipeline** — _github_workflows_publish_publish_job, _github_workflows_publish_check_release_state, _github_workflows_publish_create_release, _github_workflows_publish_npm_publish [EXTRACTED 1.00]
- **Helium Prism Splash Visual Identity** — docs_soodoh_splash_splash_screen, docs_soodoh_splash_helium_prism, docs_soodoh_splash_asterisk_mark, docs_soodoh_splash_vertical_striped_background [EXTRACTED 1.00]

## Communities (22 total, 11 thin omitted)

### Community 0 - "WebGL Gradient Shimmer Renderer"
Cohesion: 0.07
Nodes (46): ref_shaders_gradient_shimmer_frag_glsl_raw, ref_shaders_gradient_shimmer_vert_glsl_raw, clamp(), Color, createGradientShimmerRenderer(), createShaderUniforms(), easeInOutCubic(), easeOutCubic() (+38 more)

### Community 1 - "Package Dependencies & Configuration"
Cohesion: 0.05
Nodes (39): dependencies, ogl, description, devDependencies, svelte, svelte-check, @sveltejs/package, @sveltejs/vite-plugin-svelte (+31 more)

### Community 2 - "Demo App UI State"
Cohesion: 0.08
Nodes (23): svelte, src_css_styles, [], activeTabMain, activeTabPill, activeTabSmall, browser, channel (+15 more)

### Community 4 - "CI/CD & Documentation Architecture"
Cohesion: 0.11
Nodes (19): Check Release State Step, Create GitHub Release Step, Publish to NPM Step, Publish Package Job, CitationChip Component, Sovereign Design Tokens, GradientShimmer Component, Soodoh UI API Specification (+11 more)

### Community 5 - "Deno Runtime Configuration"
Cohesion: 0.12
Nodes (15): compilerOptions, lib, strict, exclude, fmt, exclude, indentWidth, lineWidth (+7 more)

### Community 6 - "Component Types & Interfaces"
Cohesion: 0.14
Nodes (12): src_lib_components_actionapproval_actionapprovaldata, src_lib_components_activitytimeline_activitydata, src_lib_components_activitytimeline_timelinestep, src_lib_components_composer_slashcommand, src_lib_components_dropdown_dropdownoption, src_lib_components_memorycard_memoryitem, src_lib_components_memorycard_memorystatus, src_lib_components_messagebubble_chatmessage (+4 more)

### Community 7 - "TypeScript Compiler Configuration"
Cohesion: 0.12
Nodes (15): compilerOptions, allowImportingTsExtensions, checkJs, declaration, declarationMap, exactOptionalPropertyTypes, isolatedModules, moduleResolution (+7 more)

### Community 10 - "Dropdown Selection Controls"
Cohesion: 0.22
Nodes (6): activeIcon, displayLabel, handleKeydown(), isPlaceholder, listboxId, selectOption()

### Community 13 - "Index Generation Script"
Cohesion: 0.33
Nodes (4): componentsDir, iconsDir, index, outputFile

### Community 14 - "Brand Identity & Visual Assets"
Cohesion: 0.60
Nodes (5): Six-Arm Asterisk Brand Mark, Centered Logo Lockup Layout, Helium Prism Brand, Helium Prism Splash Screen, Vertical Blue Banded Backdrop

### Community 15 - "Activity Timeline & Sources"
Cohesion: 0.50
Nodes (3): active, steps, idx()

## Knowledge Gaps
- **124 isolated node(s):** `check`, `nodeModulesDir`, `lock`, `exclude`, `unstable` (+119 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 150 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `[]` connect `Demo App UI State` to `Component Types & Interfaces`?**
  _High betweenness centrality (0.149) - this node is a cross-community bridge._
- **Why does `ogl` connect `Package Dependencies & Configuration` to `WebGL Gradient Shimmer Renderer`?**
  _High betweenness centrality (0.125) - this node is a cross-community bridge._
- **Why does `svelte` connect `Demo App UI State` to `Package Dependencies & Configuration`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `Soodoh UI` (e.g. with `Publish Package Job` and `HTML Demo Entry Point`) actually correct?**
  _`Soodoh UI` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `check`, `nodeModulesDir`, `lock` to the rest of the system?**
  _124 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `WebGL Gradient Shimmer Renderer` be split into smaller, more focused modules?**
  _Cohesion score 0.06560283687943262 - nodes in this community are weakly interconnected._
- **Should `Package Dependencies & Configuration` be split into smaller, more focused modules?**
  _Cohesion score 0.04878048780487805 - nodes in this community are weakly interconnected._