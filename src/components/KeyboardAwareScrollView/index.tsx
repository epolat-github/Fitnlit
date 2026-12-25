import {
  KeyboardAwareScrollView as BaseKeyboardAwareScrollView,
  KeyboardAwareScrollViewProps,
} from "react-native-keyboard-controller";

/** From the cursor to the keyboard, so that the error below a field is seen. */
const BOTTOM_OFFSET = 62;

/** A page with a form: keeps the field in use above the keyboard. */
const KeyboardAwareScrollView: React.FC<KeyboardAwareScrollViewProps> = (
  props,
) => <BaseKeyboardAwareScrollView bottomOffset={BOTTOM_OFFSET} {...props} />;

export default KeyboardAwareScrollView;
