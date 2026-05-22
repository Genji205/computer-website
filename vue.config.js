const { defineConfig } = require('@vue/cli-service')

module.exports = defineConfig({
  transpileDependencies: true,
  chainWebpack: config => {
    config.plugin('copy').tap(args => {
      const patterns = args[0].patterns || []
      patterns.forEach(pattern => {
        if (pattern.globOptions) {
          pattern.globOptions.ignore = [
            '**/index.html',
            '**/.DS_Store'
          ]
        }
      })
      return args
    })
  }
})
