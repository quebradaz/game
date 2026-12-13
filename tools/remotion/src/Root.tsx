import React from "react";
import { Composition } from "remotion";
import { MenuFundo, menuFundoDuracao, MENU_FPS } from "./MenuFundo";
import { Intro, INTRO_DUR, INTRO_FPS } from "./Intro";
import { Short, PATCH_2929, GAMEPLAY_DONO, MINUTO, shortDur, SFPS } from "./Short";

// Composições do estúdio. "MenuFundo" é o vídeo que roda atrás do menu inicial do jogo.
export const Root: React.FC = () => (
  <>
    <Composition id="MenuFundo" component={MenuFundo} durationInFrames={menuFundoDuracao()} fps={MENU_FPS} width={960} height={540} />
    <Composition id="Intro" component={Intro} durationInFrames={INTRO_DUR} fps={INTRO_FPS} width={1280} height={720} />
    <Composition id="ShortPatch2929" component={Short as any} durationInFrames={shortDur(PATCH_2929)} fps={SFPS} width={1080} height={1920} defaultProps={{ scenes: PATCH_2929, v: "PATCH 29.29", music: "menu.mp3" }} />
    <Composition id="ShortGameplayDono" component={Short as any} durationInFrames={shortDur(GAMEPLAY_DONO)} fps={SFPS} width={1080} height={1920} defaultProps={{ scenes: GAMEPLAY_DONO, v: "GAMEPLAY REAL", music: "menu.mp3", mvol: 0.22 }} />
    <Composition id="ShortMinuto" component={Short as any} durationInFrames={shortDur(MINUTO)} fps={SFPS} width={1080} height={1920} defaultProps={{ scenes: MINUTO, v: "QUEBRADA Z", music: "menu.mp3", mvol: 0.3 }} />
  </>
);
