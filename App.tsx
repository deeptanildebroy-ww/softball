import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainers } from './src/navigation/NavigationContainers';


function App(): React.JSX.Element {
  return (
    <GestureHandlerRootView>
      <NavigationContainers />
    </GestureHandlerRootView>
  );
}

export default App;
