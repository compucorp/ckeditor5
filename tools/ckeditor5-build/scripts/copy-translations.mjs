/**
 * Copy CKEditor browser translations and content styles next to the build.
 */

import { cpSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectDirectory = resolve( dirname( fileURLToPath( import.meta.url ) ), '..' );
const sourceDirectory = resolve( projectDirectory, 'node_modules/ckeditor5/dist/translations' );
const distributionDirectory = resolve( projectDirectory, '..', '..', 'js', 'dist', 'ckeditor5' );
const targetDirectory = resolve( distributionDirectory, 'translations' );

rmSync( targetDirectory, { recursive: true, force: true } );
mkdirSync( targetDirectory, { recursive: true } );

for ( const file of readdirSync( sourceDirectory ) ) {
	if ( file.endsWith( '.umd.js' ) ) {
		cpSync(
			resolve( sourceDirectory, file ),
			resolve( targetDirectory, file.replace( '.umd.js', '.js' ) )
		);
	}
}

cpSync(
	resolve( projectDirectory, 'node_modules/ckeditor5/dist/ckeditor5-content.css' ),
	resolve( distributionDirectory, 'ckeditor5-content.css' )
);
