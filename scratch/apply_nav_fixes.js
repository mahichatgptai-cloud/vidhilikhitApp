const fs = require('fs');

const standardNavStyle = `  // ==================== BOTTOM NAVIGATION BAR ====================
  bottomNavBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    width: '100%',
    backgroundColor: colors.surface,
    borderTopWidth: 1.2,
    borderTopColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: rem(8),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 8,
  },
  navTab: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  navTabLabel: {
    fontFamily: fontFamily.bold,
    fontSize: rem(10.8),
    color: colors.secondaryText,
    marginTop: 2,
  },
  navTabLabelActive: {
    color: colors.primaryTeal,
    fontWeight: '700',
  },`;

// 1. HomeScreen.jsx
{
  let file = 'src/screens/home/HomeScreen.jsx';
  let content = fs.readFileSync(file, 'utf8');
  content = content.replace(
    /\{\s*paddingBottom:\s*Math\.max\(insets\.bottom,\s*vh\(1\)\)\s*\+\s*2\s*\},/,
    '{ paddingBottom: Math.max(insets.bottom, rem(8)) + 4 },'
  );
  content = content.replace(
    /paddingTop:\s*vh\(0\.8\),/,
    'paddingTop: rem(8),'
  );
  fs.writeFileSync(file, content, 'utf8');
  console.log('Updated HomeScreen.jsx');
}

// 2. MatchmakingIntroScreen.jsx
{
  let file = 'src/screens/matchmaking/MatchmakingIntroScreen.jsx';
  let content = fs.readFileSync(file, 'utf8');

  // scrollContent
  content = content.replace(
    /scrollContent:\s*\{\s*paddingBottom:\s*vh\(2\.2\),?\s*\}/,
    'scrollContent: {\n    paddingBottom: rem(95),\n  }'
  );

  // JSX
  const oldIntroNavRegex = /\{\/\* Fixed Vedic Bottom Navigation Bar[\s\S]*?<\/View>\s*<\/ImageBackground>/m;
  const newIntroNav = `{/* Fixed Vedic Bottom Navigation Bar with Match tab Active */}
        <View
          style={[
            styles.bottomNavBar,
            { paddingBottom: Math.max(insets.bottom, rem(8)) + 4 },
          ]}
        >
          {/* Tab 1: Home */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.HOME)}
            activeOpacity={0.7}
          >
            <IconHomeFilled size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>Home</Text>
          </TouchableOpacity>

          {/* Tab 2: Kundali */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.MY_KUNDALI)}
            activeOpacity={0.7}
          >
            <IconChakra size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>Kundali</Text>
          </TouchableOpacity>

          {/* Tab 3: Match (ACTIVE) */}
          <TouchableOpacity
            style={styles.navTab}
            activeOpacity={0.9}
          >
            <IconHeart size={rem(21)} color={colors.primaryTeal} filled={true} />
            <Text style={[styles.navTabLabel, styles.navTabLabelActive]}>
              Match
            </Text>
          </TouchableOpacity>

          {/* Tab 4: Bot */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.BOT)}
            activeOpacity={0.7}
          >
            <IconBotTab size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>Bot</Text>
          </TouchableOpacity>

          {/* Tab 5: More */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.MORE)}
            activeOpacity={0.7}
          >
            <IconMenuTab size={rem(19)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>More</Text>
          </TouchableOpacity>
        </View>
      </ImageBackground>`;

  content = content.replace(oldIntroNavRegex, newIntroNav);

  // Styles
  const oldStylesRegex = /\/\/\s*={10,}\s*BOTTOM NAVIGATION BAR\s*={10,}[\s\S]*?navTabLabelActive:\s*\{[\s\S]*?\},/m;
  content = content.replace(oldStylesRegex, standardNavStyle);

  fs.writeFileSync(file, content, 'utf8');
  console.log('Updated MatchmakingIntroScreen.jsx');
}

// 3. PartnerDetailsScreen.jsx
{
  let file = 'src/screens/matchmaking/PartnerDetailsScreen.jsx';
  let content = fs.readFileSync(file, 'utf8');

  // scrollContent
  content = content.replace(
    /scrollContent:\s*\{\s*paddingBottom:\s*vh\(3\),?\s*\}/,
    'scrollContent: {\n    paddingBottom: rem(95),\n  }'
  );

  // JSX
  const oldNavRegex = /\{\/\* Fixed Vedic Bottom Navigation Bar \*\/[\s\S]*?<\/View>\s*\{\/\* Vedic Pickers Modals \*\//m;
  const newNav = `{/* Fixed Vedic Bottom Navigation Bar */}
        <View
          style={[
            styles.bottomNavBar,
            { paddingBottom: Math.max(insets.bottom, rem(8)) + 4 },
          ]}
        >
          {/* Tab 1: Home */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.HOME)}
            activeOpacity={0.7}
          >
            <IconHomeFilled size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>Home</Text>
          </TouchableOpacity>

          {/* Tab 2: Kundali */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.MY_KUNDALI)}
            activeOpacity={0.7}
          >
            <IconChakra size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>Kundali</Text>
          </TouchableOpacity>

          {/* Tab 3: Match (Active Screen) */}
          <TouchableOpacity style={styles.navTab} activeOpacity={0.7}>
            <IconHeart size={rem(21)} color={colors.primaryTeal} filled={true} />
            <Text style={[styles.navTabLabel, styles.navTabLabelActive]}>
              Match
            </Text>
          </TouchableOpacity>

          {/* Tab 4: Bot */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.BOT)}
            activeOpacity={0.7}
          >
            <IconBotTab size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>Bot</Text>
          </TouchableOpacity>

          {/* Tab 5: More */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.MORE)}
            activeOpacity={0.7}
          >
            <IconMenuTab size={rem(19)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>More</Text>
          </TouchableOpacity>
        </View>

        {/* Vedic Pickers Modals */`;

  content = content.replace(oldNavRegex, newNav);

  // Styles
  const oldStylesRegex = /\/\/\s*={10,}\s*BOTTOM NAVIGATION BAR\s*={10,}[\s\S]*?navTabLabelActive:\s*\{[\s\S]*?\},/m;
  content = content.replace(oldStylesRegex, standardNavStyle);

  fs.writeFileSync(file, content, 'utf8');
  console.log('Updated PartnerDetailsScreen.jsx');
}

// 4. CompatibilityReportScreen.jsx
{
  let file = 'src/screens/matchmaking/CompatibilityReportScreen.jsx';
  let content = fs.readFileSync(file, 'utf8');

  // scrollContent
  content = content.replace(
    /scrollContent:\s*\{\s*paddingBottom:\s*vh\(3\),?\s*\}/,
    'scrollContent: {\n    paddingBottom: rem(95),\n  }'
  );

  // JSX
  const oldNavRegex = /\{\/\* Fixed Vedic Bottom Navigation Bar \*\/[\s\S]*?<\/View>\s*<\/ImageBackground>/m;
  const newNav = `{/* Fixed Vedic Bottom Navigation Bar */}
        <View
          style={[
            styles.bottomNavBar,
            { paddingBottom: Math.max(insets.bottom, rem(8)) + 4 },
          ]}
        >
          {/* Tab 1: Home */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.HOME)}
            activeOpacity={0.7}
          >
            <IconHomeFilled size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>Home</Text>
          </TouchableOpacity>

          {/* Tab 2: Kundali */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.MY_KUNDALI)}
            activeOpacity={0.7}
          >
            <IconChakra size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>Kundali</Text>
          </TouchableOpacity>

          {/* Tab 3: Match (Active Screen) */}
          <TouchableOpacity style={styles.navTab} activeOpacity={0.7}>
            <IconHeart size={rem(21)} color={colors.primaryTeal} filled={true} />
            <Text style={[styles.navTabLabel, styles.navTabLabelActive]}>
              Match
            </Text>
          </TouchableOpacity>

          {/* Tab 4: Bot */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.BOT)}
            activeOpacity={0.7}
          >
            <IconBotTab size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>Bot</Text>
          </TouchableOpacity>

          {/* Tab 5: More */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.MORE)}
            activeOpacity={0.7}
          >
            <IconMenuTab size={rem(19)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>More</Text>
          </TouchableOpacity>
        </View>
      </ImageBackground>`;

  content = content.replace(oldNavRegex, newNav);

  // Styles
  const oldStylesRegex = /\/\/\s*={10,}\s*BOTTOM NAVIGATION BAR\s*={10,}[\s\S]*?navTabLabelActive:\s*\{[\s\S]*?\},/m;
  content = content.replace(oldStylesRegex, standardNavStyle);

  fs.writeFileSync(file, content, 'utf8');
  console.log('Updated CompatibilityReportScreen.jsx');
}

// 5. CompatibilityDetailsScreen.jsx
{
  let file = 'src/screens/matchmaking/CompatibilityDetailsScreen.jsx';
  let content = fs.readFileSync(file, 'utf8');

  // scrollContent
  content = content.replace(
    /scrollContent:\s*\{\s*paddingBottom:\s*vh\(3\),?\s*\}/,
    'scrollContent: {\n    paddingBottom: rem(95),\n  }'
  );

  // JSX
  const oldNavRegex = /\{\/\* Fixed Vedic Bottom Navigation Bar \*\/[\s\S]*?<\/View>\s*<\/ImageBackground>/m;
  const newNav = `{/* Fixed Vedic Bottom Navigation Bar */}
        <View
          style={[
            styles.bottomNavBar,
            { paddingBottom: Math.max(insets.bottom, rem(8)) + 4 },
          ]}
        >
          {/* Tab 1: Home */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.HOME)}
            activeOpacity={0.7}
          >
            <IconHomeFilled size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>Home</Text>
          </TouchableOpacity>

          {/* Tab 2: Kundali */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.MY_KUNDALI)}
            activeOpacity={0.7}
          >
            <IconChakra size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>Kundali</Text>
          </TouchableOpacity>

          {/* Tab 3: Match (Active Screen) */}
          <TouchableOpacity style={styles.navTab} activeOpacity={0.7}>
            <IconHeart size={rem(21)} color={colors.primaryTeal} filled={true} />
            <Text style={[styles.navTabLabel, styles.navTabLabelActive]}>
              Match
            </Text>
          </TouchableOpacity>

          {/* Tab 4: Bot */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.BOT)}
            activeOpacity={0.7}
          >
            <IconBotTab size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>Bot</Text>
          </TouchableOpacity>

          {/* Tab 5: More */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.MORE)}
            activeOpacity={0.7}
          >
            <IconMenuTab size={rem(19)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>More</Text>
          </TouchableOpacity>
        </View>
      </ImageBackground>`;

  content = content.replace(oldNavRegex, newNav);

  // Styles
  const oldStylesRegex = /\/\/\s*={10,}\s*BOTTOM NAVIGATION BAR\s*={10,}[\s\S]*?navTabLabelActive:\s*\{[\s\S]*?\},/m;
  content = content.replace(oldStylesRegex, standardNavStyle);

  fs.writeFileSync(file, content, 'utf8');
  console.log('Updated CompatibilityDetailsScreen.jsx');
}

// 6. MoreScreen.jsx
{
  let file = 'src/screens/more/MoreScreen.jsx';
  let content = fs.readFileSync(file, 'utf8');

  // scrollContent
  content = content.replace(
    /scrollContent:\s*\{\s*paddingBottom:\s*vh\(3\),?\s*\}/,
    'scrollContent: {\n    paddingBottom: rem(95),\n  }'
  );

  // JSX
  const oldNavRegex = /\{\/\* Fixed Vedic Bottom Navigation Bar with More active \*\/[\s\S]*?<\/View>\s*<\/ImageBackground>/m;
  const newNav = `{/* Fixed Vedic Bottom Navigation Bar with More active */}
        <View
          style={[
            styles.bottomNavBar,
            { paddingBottom: Math.max(insets.bottom, rem(8)) + 4 },
          ]}
        >
          {/* Tab 1: Home */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.HOME)}
            activeOpacity={0.7}
          >
            <IconHomeFilled size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>Home</Text>
          </TouchableOpacity>

          {/* Tab 2: Kundali */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.MY_KUNDALI)}
            activeOpacity={0.7}
          >
            <IconChakra size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>Kundali</Text>
          </TouchableOpacity>

          {/* Tab 3: Match */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.MATCHMAKING)}
            activeOpacity={0.7}
          >
            <IconHeart size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>Match</Text>
          </TouchableOpacity>

          {/* Tab 4: Bot */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.BOT)}
            activeOpacity={0.7}
          >
            <IconBotTab size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>Bot</Text>
          </TouchableOpacity>

          {/* Tab 5: More (Active) */}
          <TouchableOpacity style={styles.navTab} activeOpacity={0.7}>
            <IconMenuTab size={rem(19)} color={colors.primaryTeal} />
            <Text style={[styles.navTabLabel, styles.navTabLabelActive]}>More</Text>
          </TouchableOpacity>
        </View>
      </ImageBackground>`;

  content = content.replace(oldNavRegex, newNav);

  // Styles
  const oldStylesRegex = /\/\/\s*={10,}\s*BOTTOM NAVIGATION BAR\s*={10,}[\s\S]*?navTabLabelActive:\s*\{[\s\S]*?\},/m;
  content = content.replace(oldStylesRegex, standardNavStyle);

  fs.writeFileSync(file, content, 'utf8');
  console.log('Updated MoreScreen.jsx');
}

// 7. ProfileScreen.jsx
{
  let file = 'src/screens/profile/ProfileScreen.jsx';
  let content = fs.readFileSync(file, 'utf8');

  // scrollContent
  content = content.replace(
    /scrollContent:\s*\{\s*paddingBottom:\s*vh\(3\),?\s*\}/,
    'scrollContent: {\n    paddingBottom: rem(95),\n  }'
  );

  // JSX
  const oldNavRegex = /\{\/\* Fixed Vedic Bottom Navigation Bar \*\/[\s\S]*?<\/View>\s*<\/ImageBackground>/m;
  const newNav = `{/* Fixed Vedic Bottom Navigation Bar */}
        <View
          style={[
            styles.bottomNavBar,
            { paddingBottom: Math.max(insets.bottom, rem(8)) + 4 },
          ]}
        >
          {/* Tab 1: Home */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.HOME)}
            activeOpacity={0.7}
          >
            <IconHomeFilled size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>Home</Text>
          </TouchableOpacity>

          {/* Tab 2: Kundali */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.MY_KUNDALI)}
            activeOpacity={0.7}
          >
            <IconChakra size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>Kundali</Text>
          </TouchableOpacity>

          {/* Tab 3: Match */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.MATCHMAKING)}
            activeOpacity={0.7}
          >
            <IconHeart size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>Match</Text>
          </TouchableOpacity>

          {/* Tab 4: Bot */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.BOT)}
            activeOpacity={0.7}
          >
            <IconBotTab size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>Bot</Text>
          </TouchableOpacity>

          {/* Tab 5: More */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.MORE)}
            activeOpacity={0.7}
          >
            <IconMenuTab size={rem(19)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>More</Text>
          </TouchableOpacity>
        </View>
      </ImageBackground>`;

  content = content.replace(oldNavRegex, newNav);

  // Styles
  const oldStylesRegex = /\/\/\s*={10,}\s*BOTTOM NAVIGATION BAR\s*={10,}[\s\S]*?navTabLabelActive:\s*\{[\s\S]*?\},/m;
  content = content.replace(oldStylesRegex, standardNavStyle);

  fs.writeFileSync(file, content, 'utf8');
  console.log('Updated ProfileScreen.jsx');
}

// 8. EditProfileScreen.jsx
{
  let file = 'src/screens/profile/EditProfileScreen.jsx';
  let content = fs.readFileSync(file, 'utf8');

  // scrollContent
  content = content.replace(
    /scrollContent:\s*\{\s*paddingBottom:\s*vh\(3\),?\s*\}/,
    'scrollContent: {\n    paddingBottom: rem(95),\n  }'
  );

  // JSX
  const oldNavRegex = /\{\/\* Fixed Vedic Bottom Navigation Bar with More tab \*\/[\s\S]*?<\/View>\s*<\/ImageBackground>/m;
  const newNav = `{/* Fixed Vedic Bottom Navigation Bar with More tab */}
        <View
          style={[
            styles.bottomNavBar,
            { paddingBottom: Math.max(insets.bottom, rem(8)) + 4 },
          ]}
        >
          {/* Tab 1: Home */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.HOME)}
            activeOpacity={0.7}
          >
            <IconHomeFilled size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>Home</Text>
          </TouchableOpacity>

          {/* Tab 2: Kundali */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.MY_KUNDALI)}
            activeOpacity={0.7}
          >
            <IconChakra size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>Kundali</Text>
          </TouchableOpacity>

          {/* Tab 3: Match */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.MATCHMAKING)}
            activeOpacity={0.7}
          >
            <IconHeart size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>Match</Text>
          </TouchableOpacity>

          {/* Tab 4: Bot */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.BOT)}
            activeOpacity={0.7}
          >
            <IconBotTab size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>Bot</Text>
          </TouchableOpacity>

          {/* Tab 5: More */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.MORE)}
            activeOpacity={0.7}
          >
            <IconMenuTab size={rem(19)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>More</Text>
          </TouchableOpacity>
        </View>
      </ImageBackground>`;

  content = content.replace(oldNavRegex, newNav);

  // Styles
  const oldStylesRegex = /\/\/\s*={10,}\s*BOTTOM NAVIGATION BAR\s*={10,}[\s\S]*?navTabLabel:\s*\{[\s\S]*?\},/m;
  content = content.replace(oldStylesRegex, standardNavStyle);

  fs.writeFileSync(file, content, 'utf8');
  console.log('Updated EditProfileScreen.jsx');
}

// 9. NotificationScreen.jsx
{
  let file = 'src/screens/notifications/NotificationScreen.jsx';
  let content = fs.readFileSync(file, 'utf8');

  // scrollContent
  content = content.replace(
    /scrollContent:\s*\{\s*paddingBottom:\s*vh\(3\),?\s*\}/,
    'scrollContent: {\n    paddingBottom: rem(95),\n  }'
  );

  // JSX
  const oldNavRegex = /\{\/\* Fixed Vedic Bottom Navigation Bar \*\/[\s\S]*?<\/View>\s*<\/ImageBackground>/m;
  const newNav = `{/* Fixed Vedic Bottom Navigation Bar */}
        <View
          style={[
            styles.bottomNavBar,
            { paddingBottom: Math.max(insets.bottom, rem(8)) + 4 },
          ]}
        >
          {/* Tab 1: Home */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.HOME)}
            activeOpacity={0.7}
          >
            <IconHomeFilled size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>Home</Text>
          </TouchableOpacity>

          {/* Tab 2: Kundali */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.MY_KUNDALI)}
            activeOpacity={0.7}
          >
            <IconChakra size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>Kundali</Text>
          </TouchableOpacity>

          {/* Tab 3: Match */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.MATCHMAKING)}
            activeOpacity={0.7}
          >
            <IconHeart size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>Match</Text>
          </TouchableOpacity>

          {/* Tab 4: Bot */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.BOT)}
            activeOpacity={0.7}
          >
            <IconBotTab size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>Bot</Text>
          </TouchableOpacity>

          {/* Tab 5: More */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.MORE)}
            activeOpacity={0.7}
          >
            <IconMenuTab size={rem(19)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>More</Text>
          </TouchableOpacity>
        </View>
      </ImageBackground>`;

  content = content.replace(oldNavRegex, newNav);

  // Styles
  const oldStylesRegex = /\/\/\s*={10,}\s*BOTTOM NAVIGATION BAR\s*={10,}[\s\S]*?navTabLabelActive:\s*\{[\s\S]*?\},/m;
  content = content.replace(oldStylesRegex, standardNavStyle);

  fs.writeFileSync(file, content, 'utf8');
  console.log('Updated NotificationScreen.jsx');
}

