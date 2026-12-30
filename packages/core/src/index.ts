import { defineSetAlert } from "./components/alert/alert.js";
import { defineSetAutoplay } from "./components/autoplay/autoplay.js";
import { defineSetBanner } from "./components/banner/banner.js";
import { defineSetCode } from "./components/code/code.js";
import { defineSetImage } from "./components/image/image.js";
import { defineSetLightswitch } from "./components/lightswitch/lightswitch.js";
import { defineSetMenu } from "./components/menu/menu.js";
import { defineSetNav } from "./components/nav/nav.js";
import { defineSetRange } from "./components/range/range.js";
import { defineSetSidebar } from "./components/sidebar/sidebar.js";
import { defineSetVideo } from "./components/video/video.js";

/**
 * Defines all available Set runtime custom elements.
 *
 * Safe to call multiple times. Each component-level define function is
 * responsible for guarding its own registration.
 */
export function defineSetComponents(): void {
  defineSetAlert();
  defineSetAutoplay();
  defineSetBanner();
  defineSetCode();
  defineSetImage();
  defineSetLightswitch();
  defineSetMenu();
  defineSetNav();
  defineSetRange();
  defineSetSidebar();
  defineSetVideo();
}

export {
  buildSetAlert,
  defineSetAlert,
  renderSetAlert,
  SET_ALERT_EVENT_BEFORE_DISMISS,
  SET_ALERT_EVENT_DISMISS,
  SET_ALERT_SPEC,
  SET_ALERT_TAG_NAME,
  type SetAlertProps,
  type SetAlertSize,
  type SetAlertTone,
} from "./components/alert/alert.js";
export {
  buildSetAutoplay,
  defineSetAutoplay,
  renderSetAutoplay,
  SET_AUTOPLAY_EVENT_CHANGE,
  SET_AUTOPLAY_SPEC,
  SET_AUTOPLAY_STORAGE_KEY,
  SET_AUTOPLAY_TAG_NAME,
  type SetAutoplayAppearance,
  type SetAutoplayProps,
  type SetAutoplaySize,
} from "./components/autoplay/autoplay.js";
export {
  buildSetAvatar,
  getSetInitials,
  renderSetAvatar,
  SET_AVATAR_SPEC,
  type SetAvatarColor,
  type SetAvatarEntity,
  type SetAvatarProps,
  type SetAvatarSize,
} from "./components/avatar/avatar.js";
export {
  buildSetBadge,
  renderSetBadge,
  SET_BADGE_SPEC,
  type SetBadgeProps,
  type SetBadgeSize,
  type SetBadgeTone,
} from "./components/badge/badge.js";
export {
  buildSetBanner,
  defineSetBanner,
  renderSetBanner,
  SET_BANNER_EVENT_BEFORE_DISMISS,
  SET_BANNER_EVENT_DISMISS,
  SET_BANNER_SPEC,
  SET_BANNER_TAG_NAME,
  type SetBannerProps,
  type SetBannerTone,
} from "./components/banner/banner.js";
export {
  buildSetBlockquote,
  renderSetBlockquote,
  SET_BLOCKQUOTE_SPEC,
  type SetBlockquoteProps,
  type SetBlockquoteSize,
} from "./components/blockquote/blockquote.js";
export {
  buildSetBox,
  renderSetBox,
  SET_BOX_SPEC,
  type SetBoxBackground,
  type SetBoxPadding,
  type SetBoxProps,
  type SetBoxRadius,
} from "./components/box/box.js";
export {
  applySetButtonActivity,
  buildSetButton,
  renderSetButton,
  SET_BUTTON_SPEC,
  type SetButtonActivity,
  type SetButtonAppearance,
  type SetButtonHasPopup,
  type SetButtonLabelVisibility,
  type SetButtonPlacement,
  type SetButtonProps,
  type SetButtonSize,
  type SetButtonTone,
  type SetButtonType,
} from "./components/button/button.js";
export {
  buildSetCard,
  renderSetCard,
  SET_CARD_SPEC,
  type SetCardProps,
} from "./components/card/card.js";
export {
  buildSetCheckbox,
  renderSetCheckbox,
  SET_CHECKBOX_SPEC,
  type SetCheckboxProps,
} from "./components/checkbox/checkbox.js";
export {
  buildSetCode,
  defineSetCode,
  renderSetCode,
  SET_CODE_SPEC,
  SET_CODE_TAG_NAME,
  type SetCodeProps,
} from "./components/code/code.js";
export {
  buildSetContainer,
  renderSetContainer,
  SET_CONTAINER_SPEC,
  type SetContainerGutter,
  type SetContainerMaxInlineSize,
  type SetContainerProps,
} from "./components/container/container.js";
export {
  buildSetDetails,
  renderSetDetails,
  SET_DETAILS_SPEC,
  type SetDetailsActivity,
  type SetDetailsProps,
} from "./components/details/details.js";
export {
  buildSetDither,
  ditherLevel,
  renderSetDither,
  SET_DITHER_SPEC,
  type SetDitherCell,
  type SetDitherDirection,
  type SetDitherProps,
  type SetDitherTone,
} from "./components/dither/dither.js";
export {
  buildSetDivider,
  renderSetDivider,
  SET_DIVIDER_SPEC,
  type SetDividerOrientation,
  type SetDividerProps,
  type SetDividerTone,
} from "./components/divider/divider.js";
export {
  buildSetExpander,
  renderSetExpander,
  SET_EXPANDER_SPEC,
  type SetExpanderProps,
  type SetExpanderSize,
} from "./components/expander/expander.js";
export {
  buildSetFieldset,
  renderSetFieldset,
  SET_FIELDSET_SPEC,
  type SetFieldsetProps,
} from "./components/fieldset/fieldset.js";
export {
  buildSetFigure,
  renderSetFigure,
  SET_FIGURE_SPEC,
  type SetFigureProps,
} from "./components/figure/figure.js";
export {
  buildSetGrid,
  buildSetGridItem,
  renderSetGrid,
  renderSetGridItem,
  SET_GRID_ITEM_SPEC,
  SET_GRID_SPEC,
  type SetGridGap,
  type SetGridItemProps,
  type SetGridProps,
  type SetGridResponsiveRowGap,
  type SetGridTrack,
} from "./components/grid/grid.js";
export {
  buildSetHeading,
  renderSetHeading,
  SET_HEADING_SPEC,
  type SetHeadingProps,
  type SetHeadingSize,
} from "./components/heading/heading.js";
export {
  buildSetIcon,
  renderSetIcon,
  SET_ICON_NAMES,
  SET_ICON_SPEC,
  type SetIconMirrorMode,
  type SetIconName,
  type SetIconProps,
  type SetIconSize,
} from "./components/icon/icon.js";
export {
  buildSetImage,
  defineSetImage,
  renderSetImage,
  SET_IMAGE_SPEC,
  SET_IMAGE_TAG_NAME,
  type SetImageAspectRatio,
  type SetImageFit,
  type SetImageGravity,
  type SetImageProps,
  type SetImageScheme,
  type SetImageSource,
} from "./components/image/image.js";
export {
  buildSetInline,
  renderSetInline,
  SET_INLINE_SPEC,
  type SetInlineAlign,
  type SetInlineAs,
  type SetInlineGap,
  type SetInlineJustify,
  type SetInlineProps,
} from "./components/inline/inline.js";
export {
  buildSetInput,
  renderSetInput,
  SET_INPUT_SPEC,
  type SetInputProps,
  type SetInputType,
} from "./components/input/input.js";
export {
  buildSetLightswitch,
  defineSetLightswitch,
  renderSetLightswitch,
  SET_LIGHTSWITCH_EVENT_CHANGE,
  SET_LIGHTSWITCH_SPEC,
  SET_LIGHTSWITCH_STORAGE_KEY,
  SET_LIGHTSWITCH_TAG_NAME,
  type SetLightswitchAppearance,
  type SetLightswitchProps,
  type SetLightswitchSize,
} from "./components/lightswitch/lightswitch.js";
export {
  buildSetLink,
  renderSetLink,
  SET_LINK_SPEC,
  type SetLinkAppearance,
  type SetLinkCurrent,
  type SetLinkLabelVisibility,
  type SetLinkPlacement,
  type SetLinkProps,
  type SetLinkSize,
  type SetLinkTarget,
  type SetLinkTone,
} from "./components/link/link.js";
export {
  buildSetLogo,
  renderSetLogo,
  SET_LOGO_SPEC,
  type SetLogoProps,
  type SetLogoSize,
  type SetLogoTone,
  type SetLogoVariant,
} from "./components/logo/logo.js";
export {
  buildSetMenu,
  defineSetMenu,
  renderSetMenu,
  SET_MENU_EVENT_CHOOSE,
  SET_MENU_SPEC,
  SET_MENU_TAG_NAME,
  type SetMenuAlign,
  type SetMenuItem,
  type SetMenuProps,
} from "./components/menu/menu.js";
export {
  buildSetNav,
  defineSetNav,
  renderSetNav,
  SET_NAV_SPEC,
  SET_NAV_TAG_NAME,
  type SetNavCollapsible,
  type SetNavCurrent,
  type SetNavExpanderPosition,
  type SetNavItem,
  type SetNavProps,
  type SetNavSize,
} from "./components/nav/nav.js";
export {
  buildSetPage,
  renderSetPage,
  SET_PAGE_SPEC,
  type SetPageHeaderBackground,
  type SetPageHeaderBorder,
  type SetPageHeaderSize,
  type SetPageHeaderSticky,
  type SetPageProps,
} from "./components/page/page.js";
export {
  buildSetPattern,
  renderSetPattern,
  SET_PATTERN_SPEC,
  type SetPatternActivity,
  type SetPatternCell,
  type SetPatternProps,
  type SetPatternTone,
  type SetPatternVariant,
} from "./components/pattern/pattern.js";
export {
  buildSetPoster,
  renderSetPoster,
  renderSetPosterImage,
  SET_POSTER_SPEC,
  type SetPosterAdaptiveMedia,
  type SetPosterImageProps,
  type SetPosterMedia,
  type SetPosterProps,
  type SetPosterSurface,
} from "./components/poster/poster.js";
export {
  buildSetProse,
  renderSetProse,
  SET_PROSE_SPEC,
  type SetProseHangingPunctuation,
  type SetProseProps,
  type SetProseTone,
} from "./components/prose/prose.js";
export {
  buildSetRadios,
  renderSetRadios,
  SET_RADIOS_SPEC,
  type SetRadioItem,
  type SetRadiosOrientation,
  type SetRadiosProps,
} from "./components/radios/radios.js";
export {
  buildSetRange,
  defineSetRange,
  renderSetRange,
  SET_RANGE_SPEC,
  SET_RANGE_TAG_NAME,
  type SetRangeProps,
} from "./components/range/range.js";
export {
  buildSetRoot,
  renderSetRoot,
  SET_ROOT_SPEC,
  type SetAppOverscrollBehavior,
  type SetBrand,
  type SetDirection,
  type SetMotion,
  type SetRootProps,
  type SetTheme,
} from "./components/root/root.js";
export {
  buildSetSidebar,
  defineSetSidebar,
  renderSetSidebar,
  SET_SIDEBAR_SPEC,
  SET_SIDEBAR_TAG_NAME,
  type SetSidebarAboveNotebook,
  type SetSidebarProps,
} from "./components/sidebar/sidebar.js";
export {
  buildSetSpinner,
  renderSetSpinner,
  SET_SPINNER_SPEC,
  type SetSpinnerLabelVisibility,
  type SetSpinnerProps,
  type SetSpinnerSize,
  type SetSpinnerTone,
} from "./components/spinner/spinner.js";
export {
  buildSetStack,
  renderSetStack,
  SET_STACK_SPEC,
  type SetStackAlign,
  type SetStackAs,
  type SetStackGap,
  type SetStackProps,
} from "./components/stack/stack.js";
export {
  buildSetSurface,
  renderSetSurface,
  SET_SURFACE_SPEC,
  type SetPanelSurfaceVariant,
  type SetSurfaceProps,
  type SetSurfaceVariant,
} from "./components/surface/surface.js";
export {
  buildSetSwitch,
  renderSetSwitch,
  SET_SWITCH_SPEC,
  type SetSwitchProps,
} from "./components/switch/switch.js";
export {
  buildSetText,
  renderSetText,
  SET_TEXT_SPEC,
  type SetTextAs,
  type SetTextProps,
  type SetTextSize,
  type SetTextTone,
} from "./components/text/text.js";
export {
  buildSetTextarea,
  renderSetTextarea,
  SET_TEXTAREA_SPEC,
  type SetTextareaProps,
  type SetTextareaResize,
} from "./components/textarea/textarea.js";
export {
  buildSetVideo,
  defineSetVideo,
  renderSetVideo,
  SET_VIDEO_SPEC,
  SET_VIDEO_TAG_NAME,
  type SetVideoFit,
  type SetVideoPreload,
  type SetVideoProps,
} from "./components/video/video.js";
export { escapeHtml, serializeSetNode, type SetNode } from "./helpers/node.js";
export {
  type SetCanvasSize,
  type SetCanvasSizeOptions,
  sizeSetCanvas,
} from "./runtime/canvas.js";
export {
  createSetDitherPattern,
  fillSetDither,
  getSetBayerMatrix,
  getSetDitherCells,
  type SetBayerSize,
  type SetDitherContext,
  type SetDitherOptions,
} from "./runtime/dither.js";
export type { SetEasing } from "./runtime/easing.js";
export { runSetFrames, type SetFramesOptions } from "./runtime/frames.js";
export { resolveSetMotion, watchSetMotion } from "./runtime/motion.js";
export {
  resolveSetColor,
  resolveSetEasing,
  resolveSetLength,
  resolveSetString,
  resolveSetTime,
  type SetLengthUnit,
  type SetResolvedColor,
  watchSetTokens,
} from "./runtime/tokens.js";
export type {
  SetComponentCategory,
  SetComponentSpec,
  SetComponentSpecEvent,
  SetComponentSpecProp,
  SetSpecAttributeRule,
  SetSpecCondition,
  SetSpecContent,
  SetSpecElement,
  SetSpecOutput,
  SetSpecPropType,
  SetSpecTarget,
  SetSpecValue,
} from "./spec.js";
export { SET_COMPONENT_CATEGORIES, specToStoryTitle } from "./spec.js";
export type {
  SetAlign,
  SetAspectRatio,
  SetControlSize,
  SetHeadingLevel,
  SetInlineSize,
} from "./types.js";
