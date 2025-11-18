import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainers } from './src/navigation/NavigationContainers';


function App(): React.JSX.Element {
  return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <NavigationContainers />
      </GestureHandlerRootView>
  );
}

export default App;
