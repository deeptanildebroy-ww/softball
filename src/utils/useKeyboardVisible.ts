// import { useState, useEffect } from 'react';
// import { Keyboard, Platform } from 'react-native';

// export const useKeyboardVisible = (): boolean => {
//   const [isKeyboardVisible, setKeyboardVisible] = useState(false);

//   useEffect(() => {
//     const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
//     const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

//     const showSubscription = Keyboard.addListener(showEvent, () => {
//       setKeyboardVisible(true);
//     });

//     const hideSubscription = Keyboard.addListener(hideEvent, () => {
//       setKeyboardVisible(false);
//     });

//     // Cleanup
//     return () => {
//       showSubscription.remove();
//       hideSubscription.remove();
//     };
//   }, []);

//   return isKeyboardVisible;
// };








// useKeyboardVisible.ts
import { useState, useEffect } from 'react';
import { Keyboard, Platform, KeyboardEvent } from 'react-native';

export const useKeyboardVisible = (): boolean => {
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showSubscription = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e: KeyboardEvent) => {
        console.log('Keyboard SHOW event triggered', e.endCoordinates.height);
        setKeyboardVisible(true);
      }
    );

    const hideSubscription = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => {
        console.log('Keyboard HIDE event triggered');
        setKeyboardVisible(false);
      }
    );

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  return isKeyboardVisible;
};