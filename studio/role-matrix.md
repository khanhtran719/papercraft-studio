# Role matrix

| Logical ID | Vai trò | Runtime config | Artifact ownership |
|---|---|---|---|
| director | Film Director & Production Coordinator | `papercraft_film_director` | brief; production-state; checkpoint; outstanding-decisions |
| adaptation | Cinematic Adaptation | `papercraft_adaptation` | script-analysis; narrative-beat-map; directorial-treatment; visual-storytelling-plan; emotional-arc |
| storyboard | Storyboard & Cinematography | `papercraft_storyboard_editor` | scene-breakdown; shot-list; storyboard; camera-plan; transition-map |
| art | Art & Asset Director | `papercraft_art_performance` | visual-bible; character-design; environment-design; prop-requirements; asset-plan; lighting-plan |
| performance | Animation & Character Performance | `papercraft_art_performance` | performance-plan; action-beats; interaction-plan; motion-requirements |
| sound | Narration & Sound Director | `papercraft_sound` | narration-direction; narration-cues; pronunciation-guide; sound-design; audio-plan |
| editor | Film Editor | `papercraft_storyboard_editor` | editing-plan; pacing-map; edit-decisions |
| pipeline | Render & Pipeline Engineer | `papercraft_pipeline` | technical-production-plan; render-spec; technical-risk-report |
| reviewer | Independent Film Reviewer | `papercraft_reviewer` | creative-review; review-findings; review-verdict |

Director duy nhất ghi production-state; writer chỉ ghi output được giao. Mọi artifact có một owner execution identity, không phải chỉ tên vai. Handoff/reassign cần checkpoint và lý do.
