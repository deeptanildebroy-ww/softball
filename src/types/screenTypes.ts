
// -----------------------SCREENS----------Type Define Here---------------------
export enum Screens {
  Splash = 'Splash',
  Welcome = 'Welcome',
  CreateLineUp = 'CreateLineUp',
  Rules='Rules',
  TestScreen='TestScreen',
};


export type ScreenParamList = {
  [Screens.Splash]: undefined;
  [Screens.Welcome]: undefined;
  [Screens.CreateLineUp] : undefined;
  [Screens.Rules]:undefined;
  [Screens.TestScreen]:undefined;
};

