import React, { useCallback } from "react";
import { StyleProp, ViewStyle } from "react-native";
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetScrollView,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import { useTheme } from "../../context/ThemeContext";

interface AppBottomSheetProps {
  index: number;
  snapPoints: Array<string | number>;
  onClose?: () => void;
  children: React.ReactNode;
  scrollable?: boolean;
  contentContainerStyle?: StyleProp<ViewStyle>;
  keyboardBehavior?: "interactive" | "extend" | "fillParent";
  keyboardBlurBehavior?: "none" | "restore";
  androidKeyboardInputMode?: "adjustPan" | "adjustResize";
  enableDynamicSizing?: boolean;
  enableContentPanningGesture?: boolean;
  enablePanDownToClose?: boolean;
  enableHandlePanningGesture?: boolean;
  backdropOpacity?: number;
  backdropPressBehavior?: "none" | "close" | "collapse" | number;
}

const AppBottomSheet = React.forwardRef<BottomSheet, AppBottomSheetProps>(
  (
    {
      index,
      snapPoints,
      onClose,
      children,
      scrollable = false,
      contentContainerStyle,
      keyboardBehavior = "interactive",
      keyboardBlurBehavior = "restore",
      androidKeyboardInputMode = "adjustPan",
      enableDynamicSizing = false,
      enableContentPanningGesture = true,
      enablePanDownToClose = true,
      enableHandlePanningGesture = true,
      backdropOpacity = 0.5,
      backdropPressBehavior = "close",
    },
    ref,
  ) => {
    const { colors } = useTheme();

    const renderBackdrop = useCallback(
      (props: any) => (
        <BottomSheetBackdrop
          {...props}
          appearsOnIndex={0}
          disappearsOnIndex={-1}
          pressBehavior={backdropPressBehavior}
          opacity={backdropOpacity}
        />
      ),
      [backdropOpacity, backdropPressBehavior],
    );

    return (
      <BottomSheet
        ref={ref}
        index={index}
        snapPoints={snapPoints}
        onClose={onClose}
        enableDynamicSizing={enableDynamicSizing}
        enableContentPanningGesture={enableContentPanningGesture}
        enablePanDownToClose={enablePanDownToClose}
        enableHandlePanningGesture={enableHandlePanningGesture}
        keyboardBehavior={keyboardBehavior}
        keyboardBlurBehavior={keyboardBlurBehavior}
        android_keyboardInputMode={androidKeyboardInputMode}
        backgroundStyle={{ backgroundColor: colors.background }}
        handleIndicatorStyle={{ backgroundColor: colors.textSecondary }}
        backdropComponent={renderBackdrop}
      >
        {scrollable ? (
          <BottomSheetScrollView
            contentContainerStyle={contentContainerStyle}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </BottomSheetScrollView>
        ) : (
          <BottomSheetView style={contentContainerStyle}>
            {children}
          </BottomSheetView>
        )}
      </BottomSheet>
    );
  },
);

AppBottomSheet.displayName = "AppBottomSheet";

export default AppBottomSheet;
