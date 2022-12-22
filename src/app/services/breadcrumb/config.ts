export const getBreadCrumbData: any[] = [
  {
    title: 'Customers',
    key: 'players',
    url: '/customer-management/customers',
    children: [
      {
        title: 'Customer Details',
        key: 'player-details',
        url: '/customer-management/customer-details/',
        hasWildCard: true,
      },
    ],
  },
  {
    title: 'Users',
    key: 'users',
    url: '/users',
    children: [
      {
        title: 'Activity History',
        key: 'report-table',
        url: '/view-user/activity-history/',
        hasWildCard: true,
      },
    ],
  },
  {
    title: 'Reports',
    key: 'reports',
    url: '/reports',
    children: [
      {
        title: 'Report Details',
        key: 'report-table',
        url: '/reports/report-table/',
        hasWildCard: true,
      },
    ],
  },
  {
    title: 'Properties Management',
    key: 'propertiesManagement',
    url: '/properties-management',
  },
  {
    title: 'Notifications',
    key: 'notifications',
    url: '/notifications',
  },
  {
    title: 'Settings',
    key: 'settings',
    url: '/settings',
  },
  {
    title: 'Settlement',
    key: 'settlement',
    url: '/settlement',
    children: [
      {
        title: 'Registration',
        key: 'registration',
        url: '/settlement/registration',
      },
    ],
  },
]
