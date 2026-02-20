const dotenv = require('dotenv')
const webpack = require("webpack");
dotenv.config()

module.exports = (config) => {
    const conf = {
      ...config,
      resolve: {
        ...config.resolve,
        fallback: {
          ...(config.resolve && config.resolve.fallback),
          crypto: false,
          stream: false,
          buffer: require.resolve('buffer/'),
          process: require.resolve('process/browser'),
        },
      },
    };

    conf.plugins = [...conf.plugins,
      new webpack.DefinePlugin({
        CLIENT_KEY: JSON.stringify(process.env.CLIENT_KEY),
        ENV: JSON.stringify(process.env.ENV),
        BASE_URL: JSON.stringify(process.env.BASE_URL),
      }),
      new webpack.ProvidePlugin({
        process: 'process/browser',
        Buffer: ['buffer', 'Buffer'],
      }),
    ]
    return conf;
}
