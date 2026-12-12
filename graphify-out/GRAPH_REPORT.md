# Graph Report - Soodoh UI  (2026-09-18)

## Corpus Check
- 74 files · ~39,709 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .glsl 2, .css 1)

## Summary
- 282 nodes · 469 edges · 20 communities (12 shown, 8 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 16 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e73a1555`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- gradient-shimmer.ts
- package.json
- []
- Soodoh UI
- deno.json
- index.ts
- compilerOptions
- svelte
- Composer.svelte
- []
- InteractiveQuestions.svelte
- generate-index.ts
- Helium Prism Splash Screen
- ActivityTimeline.svelte
- Badge Component
- SoodohLogo Component
- pnpm Workspace Configuration

## God Nodes (most connected - your core abstractions)
1. `[]` - 25 edges
2. `[]` - 19 edges
3. `compilerOptions` - 14 edges
4. `createGradientShimmerRenderer()` - 7 edges
5. `Soodoh UI` - 7 edges
6. `fmt` - 6 edges
7. `scripts` - 6 edges
8. `updateSpeedUpAnimation()` - 6 edges
9. `Specialized AI Research Suite` - 6 edges
10. `clamp()` - 5 edges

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
- **Helium Prism Splash Visual Identity** — docs_soodoh_splash_splash_screen, docs_soodoh_splash_helium_prism, docs_soodoh_splash_asterisk_mark, docs_soodoh_splash_vertical_striped_background [EXTRACTED 1.00]
- **Automated Publish and Release Pipeline** — _github_workflows_publish_publish_job, _github_workflows_publish_check_release_state, _github_workflows_publish_create_release, _github_workflows_publish_npm_publish [EXTRACTED 1.00]

## Communities (20 total, 8 thin omitted)

### Community 0 - "gradient-shimmer.ts"
Cohesion: 0.07
Nodes (46): ref_shaders_gradient_shimmer_frag_glsl_raw, ref_shaders_gradient_shimmer_vert_glsl_raw, clamp(), Color, createGradientShimmerRenderer(), createShaderUniforms(), easeInOutCubic(), easeOutCubic() (+38 more)

### Community 1 - "package.json"
Cohesion: 0.04
Nodes (41): dependencies, ogl, description, devDependencies, svelte, svelte-check, @sveltejs/package, @sveltejs/vite-plugin-svelte (+33 more)

### Community 2 - "[]"
Cohesion: 0.17
Nodes (8): [], {
        action,
        loading = false,
        class: className,
        onapprove,
        ondeny,
    }, commandText, copied, isEditing, isQuestion, selectedScope, src_lib_components_interactivequestions_questionresult

### Community 4 - "Soodoh UI"
Cohesion: 0.11
Nodes (19): Check Release State Step, Create GitHub Release Step, Publish to NPM Step, Publish Package Job, CitationChip Component, Sovereign Design Tokens, GradientShimmer Component, Soodoh UI API Specification (+11 more)

### Community 5 - "deno.json"
Cohesion: 0.12
Nodes (15): compilerOptions, lib, strict, exclude, fmt, exclude, indentWidth, lineWidth (+7 more)

### Community 6 - "index.ts"
Cohesion: 0.12
Nodes (14): src_lib_components_actionapproval_actionapprovaldata, src_lib_components_actionapproval_approvalresult, src_lib_components_activitytimeline_activitydata, src_lib_components_activitytimeline_timelinestep, src_lib_components_composer_slashcommand, src_lib_components_interactivequestions_questiondata, src_lib_components_interactivequestions_questionoption, src_lib_components_memorycard_memoryitem (+6 more)

### Community 7 - "compilerOptions"
Cohesion: 0.12
Nodes (15): compilerOptions, allowImportingTsExtensions, checkJs, declaration, declarationMap, exactOptionalPropertyTypes, isolatedModules, moduleResolution (+7 more)

### Community 10 - "[]"
Cohesion: 0.11
Nodes (11): activeIcon, displayLabel, src_lib_components_dropdown_dropdownoption, handleKeydown(), isPlaceholder, listboxId, selectOption(), [] (+3 more)

### Community 11 - "InteractiveQuestions.svelte"
Cohesion: 0.24
Nodes (8): customText, {
        data,
        loading = false,
        class: className,
        categories,
        onsubmit,
        onskip,
    }, handleKeydown(), handleOptionDoubleClick(), hasSelection, selectedCategory, submit(), toggleOption()

### Community 13 - "generate-index.ts"
Cohesion: 0.33
Nodes (4): componentsDir, iconsDir, index, outputFile

### Community 14 - "Helium Prism Splash Screen"
Cohesion: 0.60
Nodes (5): Six-Arm Asterisk Brand Mark, Centered Logo Lockup Layout, Helium Prism Brand, Helium Prism Splash Screen, Vertical Blue Banded Backdrop

### Community 15 - "ActivityTimeline.svelte"
Cohesion: 0.19
Nodes (3): active, steps, idx()

## Knowledge Gaps
- **115 isolated node(s):** `check`, `nodeModulesDir`, `lock`, `exclude`, `unstable` (+110 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 151 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ogl` connect `package.json` to `gradient-shimmer.ts`?**
  _High betweenness centrality (0.137) - this node is a cross-community bridge._
- **Why does `[]` connect `[]` to `svelte/elements`, `index.ts`, `svelte`, `Composer.svelte`, `[]`, `InteractiveQuestions.svelte`, `ActivityTimeline.svelte`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `[]` (e.g. with `copyCommand()` and `handleAllow()`) actually correct?**
  _`[]` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `check`, `nodeModulesDir`, `lock` to the rest of the system?**
  _115 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `gradient-shimmer.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06560283687943262 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.044444444444444446 - nodes in this community are weakly interconnected._
- **Should `Soodoh UI` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._