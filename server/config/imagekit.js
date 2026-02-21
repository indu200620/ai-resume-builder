const ImageKit = require('imagekit');

let imagekit;

if (process.env.IMAGEKIT_PUBLIC_KEY && process.env.IMAGEKIT_PRIVATE_KEY && process.env.IMAGEKIT_URL_ENDPOINT) {
    imagekit = new ImageKit({
        publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
        privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
        urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
    });
} else {
    console.warn('ImageKit credentials missing. Image upload will not work.');
    // Mock implementation or null to prevent crash on startup
    imagekit = {
        upload: () => Promise.reject(new Error('ImageKit not configured')),
        deleteFile: () => Promise.reject(new Error('ImageKit not configured')),
    };
}


module.exports = imagekit;
