export const getBreadCrumbData: any[] = [
  {
    title: 'Organization',
    key: 'organization',
    url: '/organization',
    children: [
      {
        title: 'Dashboard',
        key: 'organization:dashboard',
        url: '/organization/dashboard',
        children: [
          {
            title: 'CMS Details',
            key: 'cms-details',
            url: '/organization/dashboard/dashboard-table',
            hasWildCard: true,
          },
        ],
      },
      {
        title: 'Employees',
        key: 'organization:employees',
        url: '/organization/employees',
        children: [
          {
            title: 'Users',
            key: 'employees:users',
            url: '/organization/employees/users',
          },
          {
            title: 'Groups',
            key: 'employees:groups',
            url: '/organization/employees/groups',
          },
          {
            title: 'Roles',
            key: 'employees:roles',
            url: '/organization/employees/roles',
          },
        ],
      },
      {
        title: 'Manage Employee Tips',
        key: 'organization:tipping',
        url: '/organization/tipping',
      },
      {
        title: 'Settings',
        key: 'organization:settings',
        url: '/organization/settings',
      },
    ],
  },
  {
    title: 'Koin Life',
    key: 'koin-life',
    url: '/koin-life',
    children: [
      {
        title: 'Reports',
        key: 'koin-life:report',
        url: '/koin-life/reports',
        children: [
          {
            title: 'Report Details',
            key: 'dynamic-table',
            url: '/koin-life/reports/dynamic-table/',
            hasWildCard: true,
            isDynamic: true,
          },
        ],
      },
      {
        title: 'Customers',
        key: 'koin-life:customers',
        url: '/koin-life/customers',
        children: [
          {
            title: 'Profile',
            key: 'player-details',
            url: '/koin-life/customers/profile/',
            hasWildCard: true,
          },
        ],
      },
    ],
  },
  {
    title: 'Koin Direct',
    key: 'koin-direct',
    url: '/koin-direct',
    children: [
      {
        title: 'Reports',
        key: 'koin-direct:report',
        url: '/koin-direct/reports',
        children: [
          {
            title: 'Report Details',
            key: 'report-table',
            url: '/koin-direct/reports/report-table/',
            hasWildCard: true,
            isDynamic: true,
          },
        ],
      },
      {
        title: 'Customers',
        key: 'koin-direct:customers',
        url: '/koin-direct/customers',
        children: [
          {
            title: 'Profile',
            key: 'player-details',
            url: '/koin-direct/customers/profile/',
            hasWildCard: true,
          },
        ],
      },
    ],
  },
  {
    title: 'Account',
    key: 'account',
    url: '/account',
    children: [
      {
        title: 'Profile',
        key: 'account:profile',
        url: '/account/profile',
      },
      {
        title: 'Edit Profile',
        key: 'account:edit-profile',
        url: '/account/edit-profile',
      },
      {
        title: 'Change Password',
        key: 'account:change-password',
        url: '/account/change-password',
      },
      {
        title: 'Notifications',
        key: 'account:notifications',
        url: '/account/notifications',
      },
    ],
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
