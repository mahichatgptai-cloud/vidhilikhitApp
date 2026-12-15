const fs = require('fs');
const path = require('path');

// Helper to update bottomNavBar in stylesheet
function updateBottomNavBarStyle(content) {
  // Replace bottomNavBar, navTab, activeNavBadge (if exists), navTabLabel, navTabLabelActive
  const regex = /bottomNavBar:\s*\{[\s\S]*?navTabLabelActive:\s*\{[\s\S]*?\},/m;
  const newStyles = `bottomNavBar: {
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

  if (regex.test(content)) {
    return content.replace(regex, newStyles);
  }
  return content;
}

console.log("Helper script ready");

