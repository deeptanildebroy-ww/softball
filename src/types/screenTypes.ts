
// -----------------------SCREENS----------Type Define Here---------------------
export enum Screens {
  Splash = 'Splash',
  Welcome = 'Welcome',
  CreateLineUp = 'CreateLineUp',
  Rules='Rules',
  TestScreen='TestScreen',
  Home='Home',
  Settings='Settings',
  Gamelog='Gamelog',
  TabScreen = 'TabScreen'

};


export type ScreenParamList = {
  [Screens.Splash]: undefined;
  [Screens.Welcome]: undefined;
  [Screens.CreateLineUp] : undefined;
  [Screens.Rules]:undefined;
  [Screens.TestScreen]:undefined;
  [Screens.Gamelog]:undefined;
  [Screens.Settings]:undefined;
  [Screens.Home]:undefined;
  [Screens.TabScreen]:undefined;
};

