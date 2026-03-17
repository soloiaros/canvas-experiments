import path from "path";
import HtmlWebpackPlugin from 'html-webpack-plugin';

export default {
  mode: "development",
  entry: "./index.js",
  output: {
    filename: "main.js",
    path: path.resolve(import.meta.dirname, "dist"),
    clean: true,
    publicPath: '/',
  },
  devtool: "eval-source-map",
  devServer: {
    watchFiles: ["./template.html"],
    static: './dist',
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: "./template.html",
    }),
  ],
  module: {
    rules: [
      {
        test: /\.css$/i,
        use: ["style-loader", "css-loader"],
      },
      {
        test: /\.(png|svg|jpg|gif|jpeg)$/i,
        type: "asset/resource",
      },
      {
        test: /\.(woff|woff2|ttf|otf|eot)/i,
        type: "asset/resource",
      },
    ],
  },
};