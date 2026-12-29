import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

import { lockdownPublicSchema } from '../lib/lockdown'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_hero_settings_animation" AS ENUM('full', 'soft', 'off');
  CREATE TYPE "public"."enum_pages_blocks_hero_settings_background" AS ENUM('bg', 'surface', 'band');
  CREATE TYPE "public"."enum_pages_blocks_paths_settings_animation" AS ENUM('full', 'soft', 'off');
  CREATE TYPE "public"."enum_pages_blocks_paths_settings_background" AS ENUM('bg', 'surface', 'band');
  CREATE TYPE "public"."enum_pages_blocks_featured_projects_source" AS ENUM('featured', 'manual');
  CREATE TYPE "public"."enum_pages_blocks_featured_projects_settings_animation" AS ENUM('full', 'soft', 'off');
  CREATE TYPE "public"."enum_pages_blocks_featured_projects_settings_background" AS ENUM('bg', 'surface', 'band');
  CREATE TYPE "public"."enum_pages_blocks_project_index_settings_animation" AS ENUM('full', 'soft', 'off');
  CREATE TYPE "public"."enum_pages_blocks_project_index_settings_background" AS ENUM('bg', 'surface', 'band');
  CREATE TYPE "public"."enum_pages_blocks_now_settings_animation" AS ENUM('full', 'soft', 'off');
  CREATE TYPE "public"."enum_pages_blocks_now_settings_background" AS ENUM('bg', 'surface', 'band');
  CREATE TYPE "public"."enum_pages_blocks_latest_notes_settings_animation" AS ENUM('full', 'soft', 'off');
  CREATE TYPE "public"."enum_pages_blocks_latest_notes_settings_background" AS ENUM('bg', 'surface', 'band');
  CREATE TYPE "public"."enum_pages_blocks_rich_text_settings_animation" AS ENUM('full', 'soft', 'off');
  CREATE TYPE "public"."enum_pages_blocks_rich_text_settings_background" AS ENUM('bg', 'surface', 'band');
  CREATE TYPE "public"."enum_pages_blocks_cta_settings_animation" AS ENUM('full', 'soft', 'off');
  CREATE TYPE "public"."enum_pages_blocks_cta_settings_background" AS ENUM('bg', 'surface', 'band');
  CREATE TYPE "public"."enum_pages_blocks_faq_settings_animation" AS ENUM('full', 'soft', 'off');
  CREATE TYPE "public"."enum_pages_blocks_faq_settings_background" AS ENUM('bg', 'surface', 'band');
  CREATE TYPE "public"."enum_pages_blocks_gallery_settings_animation" AS ENUM('full', 'soft', 'off');
  CREATE TYPE "public"."enum_pages_blocks_gallery_settings_background" AS ENUM('bg', 'surface', 'band');
  CREATE TYPE "public"."enum_pages_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__pages_v_blocks_hero_settings_animation" AS ENUM('full', 'soft', 'off');
  CREATE TYPE "public"."enum__pages_v_blocks_hero_settings_background" AS ENUM('bg', 'surface', 'band');
  CREATE TYPE "public"."enum__pages_v_blocks_paths_settings_animation" AS ENUM('full', 'soft', 'off');
  CREATE TYPE "public"."enum__pages_v_blocks_paths_settings_background" AS ENUM('bg', 'surface', 'band');
  CREATE TYPE "public"."enum__pages_v_blocks_featured_projects_source" AS ENUM('featured', 'manual');
  CREATE TYPE "public"."enum__pages_v_blocks_featured_projects_settings_animation" AS ENUM('full', 'soft', 'off');
  CREATE TYPE "public"."enum__pages_v_blocks_featured_projects_settings_background" AS ENUM('bg', 'surface', 'band');
  CREATE TYPE "public"."enum__pages_v_blocks_project_index_settings_animation" AS ENUM('full', 'soft', 'off');
  CREATE TYPE "public"."enum__pages_v_blocks_project_index_settings_background" AS ENUM('bg', 'surface', 'band');
  CREATE TYPE "public"."enum__pages_v_blocks_now_settings_animation" AS ENUM('full', 'soft', 'off');
  CREATE TYPE "public"."enum__pages_v_blocks_now_settings_background" AS ENUM('bg', 'surface', 'band');
  CREATE TYPE "public"."enum__pages_v_blocks_latest_notes_settings_animation" AS ENUM('full', 'soft', 'off');
  CREATE TYPE "public"."enum__pages_v_blocks_latest_notes_settings_background" AS ENUM('bg', 'surface', 'band');
  CREATE TYPE "public"."enum__pages_v_blocks_rich_text_settings_animation" AS ENUM('full', 'soft', 'off');
  CREATE TYPE "public"."enum__pages_v_blocks_rich_text_settings_background" AS ENUM('bg', 'surface', 'band');
  CREATE TYPE "public"."enum__pages_v_blocks_cta_settings_animation" AS ENUM('full', 'soft', 'off');
  CREATE TYPE "public"."enum__pages_v_blocks_cta_settings_background" AS ENUM('bg', 'surface', 'band');
  CREATE TYPE "public"."enum__pages_v_blocks_faq_settings_animation" AS ENUM('full', 'soft', 'off');
  CREATE TYPE "public"."enum__pages_v_blocks_faq_settings_background" AS ENUM('bg', 'surface', 'band');
  CREATE TYPE "public"."enum__pages_v_blocks_gallery_settings_animation" AS ENUM('full', 'soft', 'off');
  CREATE TYPE "public"."enum__pages_v_blocks_gallery_settings_background" AS ENUM('bg', 'surface', 'band');
  CREATE TYPE "public"."enum__pages_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__pages_v_published_locale" AS ENUM('mn', 'en');
  CREATE TABLE "pages_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"primary_href" varchar,
  	"secondary_href" varchar,
  	"show_project_map" boolean DEFAULT true,
  	"settings_animation" "enum_pages_blocks_hero_settings_animation" DEFAULT 'full',
  	"settings_background" "enum_pages_blocks_hero_settings_background" DEFAULT 'bg',
  	"settings_hide_on_mobile" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_hero_locales" (
  	"eyebrow" varchar,
  	"title" varchar,
  	"text" varchar,
  	"primary_label" varchar,
  	"secondary_label" varchar,
  	"availability" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_paths_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"href" varchar
  );
  
  CREATE TABLE "pages_blocks_paths_items_locales" (
  	"question" varchar,
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_paths" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"settings_animation" "enum_pages_blocks_paths_settings_animation" DEFAULT 'full',
  	"settings_background" "enum_pages_blocks_paths_settings_background" DEFAULT 'bg',
  	"settings_hide_on_mobile" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_paths_locales" (
  	"heading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_featured_projects" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"source" "enum_pages_blocks_featured_projects_source" DEFAULT 'featured',
  	"settings_animation" "enum_pages_blocks_featured_projects_settings_animation" DEFAULT 'full',
  	"settings_background" "enum_pages_blocks_featured_projects_settings_background" DEFAULT 'bg',
  	"settings_hide_on_mobile" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_featured_projects_locales" (
  	"heading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_project_index" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"exclude_featured" boolean DEFAULT true,
  	"link_href" varchar,
  	"settings_animation" "enum_pages_blocks_project_index_settings_animation" DEFAULT 'full',
  	"settings_background" "enum_pages_blocks_project_index_settings_background" DEFAULT 'bg',
  	"settings_hide_on_mobile" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_project_index_locales" (
  	"heading" varchar,
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_now_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "pages_blocks_now_items_locales" (
  	"label" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_now" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"settings_animation" "enum_pages_blocks_now_settings_animation" DEFAULT 'full',
  	"settings_background" "enum_pages_blocks_now_settings_background" DEFAULT 'bg',
  	"settings_hide_on_mobile" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_now_locales" (
  	"heading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_latest_notes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"count" numeric DEFAULT 3,
  	"settings_animation" "enum_pages_blocks_latest_notes_settings_animation" DEFAULT 'full',
  	"settings_background" "enum_pages_blocks_latest_notes_settings_background" DEFAULT 'bg',
  	"settings_hide_on_mobile" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_latest_notes_locales" (
  	"heading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"settings_animation" "enum_pages_blocks_rich_text_settings_animation" DEFAULT 'full',
  	"settings_background" "enum_pages_blocks_rich_text_settings_background" DEFAULT 'bg',
  	"settings_hide_on_mobile" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_rich_text_locales" (
  	"content" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_cta" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_href" varchar,
  	"settings_animation" "enum_pages_blocks_cta_settings_animation" DEFAULT 'full',
  	"settings_background" "enum_pages_blocks_cta_settings_background" DEFAULT 'bg',
  	"settings_hide_on_mobile" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_cta_locales" (
  	"heading" varchar,
  	"text" varchar,
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_faq_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "pages_blocks_faq_items_locales" (
  	"question" varchar,
  	"answer" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"settings_animation" "enum_pages_blocks_faq_settings_animation" DEFAULT 'full',
  	"settings_background" "enum_pages_blocks_faq_settings_background" DEFAULT 'bg',
  	"settings_hide_on_mobile" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_faq_locales" (
  	"heading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_gallery_images" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer
  );
  
  CREATE TABLE "pages_blocks_gallery_images_locales" (
  	"caption" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"settings_animation" "enum_pages_blocks_gallery_settings_animation" DEFAULT 'full',
  	"settings_background" "enum_pages_blocks_gallery_settings_background" DEFAULT 'bg',
  	"settings_hide_on_mobile" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_gallery_locales" (
  	"heading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"seo_og_image_id" integer,
  	"seo_noindex" boolean DEFAULT false,
  	"slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_pages_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "pages_locales" (
  	"title" varchar,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "pages_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"projects_id" integer
  );
  
  CREATE TABLE "_pages_v_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"primary_href" varchar,
  	"secondary_href" varchar,
  	"show_project_map" boolean DEFAULT true,
  	"settings_animation" "enum__pages_v_blocks_hero_settings_animation" DEFAULT 'full',
  	"settings_background" "enum__pages_v_blocks_hero_settings_background" DEFAULT 'bg',
  	"settings_hide_on_mobile" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_hero_locales" (
  	"eyebrow" varchar,
  	"title" varchar,
  	"text" varchar,
  	"primary_label" varchar,
  	"secondary_label" varchar,
  	"availability" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_paths_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_paths_items_locales" (
  	"question" varchar,
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_paths" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"settings_animation" "enum__pages_v_blocks_paths_settings_animation" DEFAULT 'full',
  	"settings_background" "enum__pages_v_blocks_paths_settings_background" DEFAULT 'bg',
  	"settings_hide_on_mobile" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_paths_locales" (
  	"heading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_featured_projects" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"source" "enum__pages_v_blocks_featured_projects_source" DEFAULT 'featured',
  	"settings_animation" "enum__pages_v_blocks_featured_projects_settings_animation" DEFAULT 'full',
  	"settings_background" "enum__pages_v_blocks_featured_projects_settings_background" DEFAULT 'bg',
  	"settings_hide_on_mobile" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_featured_projects_locales" (
  	"heading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_project_index" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"exclude_featured" boolean DEFAULT true,
  	"link_href" varchar,
  	"settings_animation" "enum__pages_v_blocks_project_index_settings_animation" DEFAULT 'full',
  	"settings_background" "enum__pages_v_blocks_project_index_settings_background" DEFAULT 'bg',
  	"settings_hide_on_mobile" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_project_index_locales" (
  	"heading" varchar,
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_now_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_now_items_locales" (
  	"label" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_now" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"settings_animation" "enum__pages_v_blocks_now_settings_animation" DEFAULT 'full',
  	"settings_background" "enum__pages_v_blocks_now_settings_background" DEFAULT 'bg',
  	"settings_hide_on_mobile" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_now_locales" (
  	"heading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_latest_notes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"count" numeric DEFAULT 3,
  	"settings_animation" "enum__pages_v_blocks_latest_notes_settings_animation" DEFAULT 'full',
  	"settings_background" "enum__pages_v_blocks_latest_notes_settings_background" DEFAULT 'bg',
  	"settings_hide_on_mobile" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_latest_notes_locales" (
  	"heading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"settings_animation" "enum__pages_v_blocks_rich_text_settings_animation" DEFAULT 'full',
  	"settings_background" "enum__pages_v_blocks_rich_text_settings_background" DEFAULT 'bg',
  	"settings_hide_on_mobile" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_rich_text_locales" (
  	"content" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_cta" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_href" varchar,
  	"settings_animation" "enum__pages_v_blocks_cta_settings_animation" DEFAULT 'full',
  	"settings_background" "enum__pages_v_blocks_cta_settings_background" DEFAULT 'bg',
  	"settings_hide_on_mobile" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_cta_locales" (
  	"heading" varchar,
  	"text" varchar,
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_faq_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_faq_items_locales" (
  	"question" varchar,
  	"answer" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"settings_animation" "enum__pages_v_blocks_faq_settings_animation" DEFAULT 'full',
  	"settings_background" "enum__pages_v_blocks_faq_settings_background" DEFAULT 'bg',
  	"settings_hide_on_mobile" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_faq_locales" (
  	"heading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_gallery_images" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_gallery_images_locales" (
  	"caption" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"settings_animation" "enum__pages_v_blocks_gallery_settings_animation" DEFAULT 'full',
  	"settings_background" "enum__pages_v_blocks_gallery_settings_background" DEFAULT 'bg',
  	"settings_hide_on_mobile" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_gallery_locales" (
  	"heading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_seo_og_image_id" integer,
  	"version_seo_noindex" boolean DEFAULT false,
  	"version_slug" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__pages_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__pages_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_pages_v_locales" (
  	"version_title" varchar,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"projects_id" integer
  );
  
  CREATE TABLE "brand" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"colors_bg" varchar,
  	"colors_surface" varchar,
  	"colors_card" varchar,
  	"colors_ink" varchar,
  	"colors_muted" varchar,
  	"colors_focus" varchar,
  	"colors_danger" varchar,
  	"logo_id" integer,
  	"seo_og_image_id" integer,
  	"seo_noindex" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "brand_locales" (
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "navigation_header" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "navigation_header_locales" (
  	"label" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "navigation_footer" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "navigation_footer_locales" (
  	"label" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "navigation" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_cta_href" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "navigation_locales" (
  	"header_cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "pages_id" integer;
  ALTER TABLE "pages_blocks_hero" ADD CONSTRAINT "pages_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero_locales" ADD CONSTRAINT "pages_blocks_hero_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_paths_items" ADD CONSTRAINT "pages_blocks_paths_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_paths"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_paths_items_locales" ADD CONSTRAINT "pages_blocks_paths_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_paths_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_paths" ADD CONSTRAINT "pages_blocks_paths_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_paths_locales" ADD CONSTRAINT "pages_blocks_paths_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_paths"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_featured_projects" ADD CONSTRAINT "pages_blocks_featured_projects_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_featured_projects_locales" ADD CONSTRAINT "pages_blocks_featured_projects_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_featured_projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_project_index" ADD CONSTRAINT "pages_blocks_project_index_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_project_index_locales" ADD CONSTRAINT "pages_blocks_project_index_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_project_index"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_now_items" ADD CONSTRAINT "pages_blocks_now_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_now"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_now_items_locales" ADD CONSTRAINT "pages_blocks_now_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_now_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_now" ADD CONSTRAINT "pages_blocks_now_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_now_locales" ADD CONSTRAINT "pages_blocks_now_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_now"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_latest_notes" ADD CONSTRAINT "pages_blocks_latest_notes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_latest_notes_locales" ADD CONSTRAINT "pages_blocks_latest_notes_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_latest_notes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_rich_text" ADD CONSTRAINT "pages_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_rich_text_locales" ADD CONSTRAINT "pages_blocks_rich_text_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_rich_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_cta" ADD CONSTRAINT "pages_blocks_cta_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_cta_locales" ADD CONSTRAINT "pages_blocks_cta_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_cta"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_faq_items" ADD CONSTRAINT "pages_blocks_faq_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_faq_items_locales" ADD CONSTRAINT "pages_blocks_faq_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_faq_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_faq" ADD CONSTRAINT "pages_blocks_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_faq_locales" ADD CONSTRAINT "pages_blocks_faq_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_gallery_images" ADD CONSTRAINT "pages_blocks_gallery_images_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_gallery_images" ADD CONSTRAINT "pages_blocks_gallery_images_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_gallery"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_gallery_images_locales" ADD CONSTRAINT "pages_blocks_gallery_images_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_gallery_images"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_gallery" ADD CONSTRAINT "pages_blocks_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_gallery_locales" ADD CONSTRAINT "pages_blocks_gallery_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_gallery"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages" ADD CONSTRAINT "pages_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_locales" ADD CONSTRAINT "pages_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero" ADD CONSTRAINT "_pages_v_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero_locales" ADD CONSTRAINT "_pages_v_blocks_hero_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_paths_items" ADD CONSTRAINT "_pages_v_blocks_paths_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_paths"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_paths_items_locales" ADD CONSTRAINT "_pages_v_blocks_paths_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_paths_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_paths" ADD CONSTRAINT "_pages_v_blocks_paths_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_paths_locales" ADD CONSTRAINT "_pages_v_blocks_paths_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_paths"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_featured_projects" ADD CONSTRAINT "_pages_v_blocks_featured_projects_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_featured_projects_locales" ADD CONSTRAINT "_pages_v_blocks_featured_projects_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_featured_projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_project_index" ADD CONSTRAINT "_pages_v_blocks_project_index_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_project_index_locales" ADD CONSTRAINT "_pages_v_blocks_project_index_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_project_index"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_now_items" ADD CONSTRAINT "_pages_v_blocks_now_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_now"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_now_items_locales" ADD CONSTRAINT "_pages_v_blocks_now_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_now_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_now" ADD CONSTRAINT "_pages_v_blocks_now_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_now_locales" ADD CONSTRAINT "_pages_v_blocks_now_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_now"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_latest_notes" ADD CONSTRAINT "_pages_v_blocks_latest_notes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_latest_notes_locales" ADD CONSTRAINT "_pages_v_blocks_latest_notes_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_latest_notes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_rich_text" ADD CONSTRAINT "_pages_v_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_rich_text_locales" ADD CONSTRAINT "_pages_v_blocks_rich_text_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_rich_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_cta" ADD CONSTRAINT "_pages_v_blocks_cta_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_cta_locales" ADD CONSTRAINT "_pages_v_blocks_cta_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_cta"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_faq_items" ADD CONSTRAINT "_pages_v_blocks_faq_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_faq_items_locales" ADD CONSTRAINT "_pages_v_blocks_faq_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_faq_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_faq" ADD CONSTRAINT "_pages_v_blocks_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_faq_locales" ADD CONSTRAINT "_pages_v_blocks_faq_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_gallery_images" ADD CONSTRAINT "_pages_v_blocks_gallery_images_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_gallery_images" ADD CONSTRAINT "_pages_v_blocks_gallery_images_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_gallery"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_gallery_images_locales" ADD CONSTRAINT "_pages_v_blocks_gallery_images_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_gallery_images"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_gallery" ADD CONSTRAINT "_pages_v_blocks_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_gallery_locales" ADD CONSTRAINT "_pages_v_blocks_gallery_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_gallery"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_parent_id_pages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_version_seo_og_image_id_media_id_fk" FOREIGN KEY ("version_seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_locales" ADD CONSTRAINT "_pages_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "brand" ADD CONSTRAINT "brand_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "brand" ADD CONSTRAINT "brand_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "brand_locales" ADD CONSTRAINT "brand_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."brand"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_header" ADD CONSTRAINT "navigation_header_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_header_locales" ADD CONSTRAINT "navigation_header_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation_header"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_footer" ADD CONSTRAINT "navigation_footer_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_footer_locales" ADD CONSTRAINT "navigation_footer_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation_footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_locales" ADD CONSTRAINT "navigation_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_hero_order_idx" ON "pages_blocks_hero" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_parent_id_idx" ON "pages_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_path_idx" ON "pages_blocks_hero" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_hero_locales_locale_parent_id_unique" ON "pages_blocks_hero_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_hero_locales_parent_id_idx" ON "pages_blocks_hero_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_paths_items_order_idx" ON "pages_blocks_paths_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_paths_items_parent_id_idx" ON "pages_blocks_paths_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_paths_items_locales_locale_parent_id_unique" ON "pages_blocks_paths_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_paths_items_locales_parent_id_idx" ON "pages_blocks_paths_items_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_paths_order_idx" ON "pages_blocks_paths" USING btree ("_order");
  CREATE INDEX "pages_blocks_paths_parent_id_idx" ON "pages_blocks_paths" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_paths_path_idx" ON "pages_blocks_paths" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_paths_locales_locale_parent_id_unique" ON "pages_blocks_paths_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_paths_locales_parent_id_idx" ON "pages_blocks_paths_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_featured_projects_order_idx" ON "pages_blocks_featured_projects" USING btree ("_order");
  CREATE INDEX "pages_blocks_featured_projects_parent_id_idx" ON "pages_blocks_featured_projects" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_featured_projects_path_idx" ON "pages_blocks_featured_projects" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_featured_projects_locales_locale_parent_id_uniq" ON "pages_blocks_featured_projects_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_featured_projects_locales_parent_id_idx" ON "pages_blocks_featured_projects_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_project_index_order_idx" ON "pages_blocks_project_index" USING btree ("_order");
  CREATE INDEX "pages_blocks_project_index_parent_id_idx" ON "pages_blocks_project_index" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_project_index_path_idx" ON "pages_blocks_project_index" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_project_index_locales_locale_parent_id_unique" ON "pages_blocks_project_index_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_project_index_locales_parent_id_idx" ON "pages_blocks_project_index_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_now_items_order_idx" ON "pages_blocks_now_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_now_items_parent_id_idx" ON "pages_blocks_now_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_now_items_locales_locale_parent_id_unique" ON "pages_blocks_now_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_now_items_locales_parent_id_idx" ON "pages_blocks_now_items_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_now_order_idx" ON "pages_blocks_now" USING btree ("_order");
  CREATE INDEX "pages_blocks_now_parent_id_idx" ON "pages_blocks_now" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_now_path_idx" ON "pages_blocks_now" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_now_locales_locale_parent_id_unique" ON "pages_blocks_now_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_now_locales_parent_id_idx" ON "pages_blocks_now_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_latest_notes_order_idx" ON "pages_blocks_latest_notes" USING btree ("_order");
  CREATE INDEX "pages_blocks_latest_notes_parent_id_idx" ON "pages_blocks_latest_notes" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_latest_notes_path_idx" ON "pages_blocks_latest_notes" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_latest_notes_locales_locale_parent_id_unique" ON "pages_blocks_latest_notes_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_latest_notes_locales_parent_id_idx" ON "pages_blocks_latest_notes_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_rich_text_order_idx" ON "pages_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "pages_blocks_rich_text_parent_id_idx" ON "pages_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_rich_text_path_idx" ON "pages_blocks_rich_text" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_rich_text_locales_locale_parent_id_unique" ON "pages_blocks_rich_text_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_rich_text_locales_parent_id_idx" ON "pages_blocks_rich_text_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_cta_order_idx" ON "pages_blocks_cta" USING btree ("_order");
  CREATE INDEX "pages_blocks_cta_parent_id_idx" ON "pages_blocks_cta" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_cta_path_idx" ON "pages_blocks_cta" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_cta_locales_locale_parent_id_unique" ON "pages_blocks_cta_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_cta_locales_parent_id_idx" ON "pages_blocks_cta_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_faq_items_order_idx" ON "pages_blocks_faq_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_faq_items_parent_id_idx" ON "pages_blocks_faq_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_faq_items_locales_locale_parent_id_unique" ON "pages_blocks_faq_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_faq_items_locales_parent_id_idx" ON "pages_blocks_faq_items_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_faq_order_idx" ON "pages_blocks_faq" USING btree ("_order");
  CREATE INDEX "pages_blocks_faq_parent_id_idx" ON "pages_blocks_faq" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_faq_path_idx" ON "pages_blocks_faq" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_faq_locales_locale_parent_id_unique" ON "pages_blocks_faq_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_faq_locales_parent_id_idx" ON "pages_blocks_faq_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_gallery_images_order_idx" ON "pages_blocks_gallery_images" USING btree ("_order");
  CREATE INDEX "pages_blocks_gallery_images_parent_id_idx" ON "pages_blocks_gallery_images" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_gallery_images_image_idx" ON "pages_blocks_gallery_images" USING btree ("image_id");
  CREATE UNIQUE INDEX "pages_blocks_gallery_images_locales_locale_parent_id_unique" ON "pages_blocks_gallery_images_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_gallery_images_locales_parent_id_idx" ON "pages_blocks_gallery_images_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_gallery_order_idx" ON "pages_blocks_gallery" USING btree ("_order");
  CREATE INDEX "pages_blocks_gallery_parent_id_idx" ON "pages_blocks_gallery" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_gallery_path_idx" ON "pages_blocks_gallery" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_gallery_locales_locale_parent_id_unique" ON "pages_blocks_gallery_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_gallery_locales_parent_id_idx" ON "pages_blocks_gallery_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_seo_seo_og_image_idx" ON "pages" USING btree ("seo_og_image_id");
  CREATE UNIQUE INDEX "pages_slug_idx" ON "pages" USING btree ("slug");
  CREATE INDEX "pages_updated_at_idx" ON "pages" USING btree ("updated_at");
  CREATE INDEX "pages_created_at_idx" ON "pages" USING btree ("created_at");
  CREATE INDEX "pages__status_idx" ON "pages" USING btree ("_status");
  CREATE UNIQUE INDEX "pages_locales_locale_parent_id_unique" ON "pages_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_locales_parent_id_idx" ON "pages_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_rels_order_idx" ON "pages_rels" USING btree ("order");
  CREATE INDEX "pages_rels_parent_idx" ON "pages_rels" USING btree ("parent_id");
  CREATE INDEX "pages_rels_path_idx" ON "pages_rels" USING btree ("path");
  CREATE INDEX "pages_rels_projects_id_idx" ON "pages_rels" USING btree ("projects_id");
  CREATE INDEX "_pages_v_blocks_hero_order_idx" ON "_pages_v_blocks_hero" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_hero_parent_id_idx" ON "_pages_v_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_hero_path_idx" ON "_pages_v_blocks_hero" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_hero_locales_locale_parent_id_unique" ON "_pages_v_blocks_hero_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_hero_locales_parent_id_idx" ON "_pages_v_blocks_hero_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_paths_items_order_idx" ON "_pages_v_blocks_paths_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_paths_items_parent_id_idx" ON "_pages_v_blocks_paths_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_paths_items_locales_locale_parent_id_unique" ON "_pages_v_blocks_paths_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_paths_items_locales_parent_id_idx" ON "_pages_v_blocks_paths_items_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_paths_order_idx" ON "_pages_v_blocks_paths" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_paths_parent_id_idx" ON "_pages_v_blocks_paths" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_paths_path_idx" ON "_pages_v_blocks_paths" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_paths_locales_locale_parent_id_unique" ON "_pages_v_blocks_paths_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_paths_locales_parent_id_idx" ON "_pages_v_blocks_paths_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_featured_projects_order_idx" ON "_pages_v_blocks_featured_projects" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_featured_projects_parent_id_idx" ON "_pages_v_blocks_featured_projects" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_featured_projects_path_idx" ON "_pages_v_blocks_featured_projects" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_featured_projects_locales_locale_parent_id_u" ON "_pages_v_blocks_featured_projects_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_featured_projects_locales_parent_id_idx" ON "_pages_v_blocks_featured_projects_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_project_index_order_idx" ON "_pages_v_blocks_project_index" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_project_index_parent_id_idx" ON "_pages_v_blocks_project_index" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_project_index_path_idx" ON "_pages_v_blocks_project_index" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_project_index_locales_locale_parent_id_uniqu" ON "_pages_v_blocks_project_index_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_project_index_locales_parent_id_idx" ON "_pages_v_blocks_project_index_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_now_items_order_idx" ON "_pages_v_blocks_now_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_now_items_parent_id_idx" ON "_pages_v_blocks_now_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_now_items_locales_locale_parent_id_unique" ON "_pages_v_blocks_now_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_now_items_locales_parent_id_idx" ON "_pages_v_blocks_now_items_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_now_order_idx" ON "_pages_v_blocks_now" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_now_parent_id_idx" ON "_pages_v_blocks_now" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_now_path_idx" ON "_pages_v_blocks_now" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_now_locales_locale_parent_id_unique" ON "_pages_v_blocks_now_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_now_locales_parent_id_idx" ON "_pages_v_blocks_now_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_latest_notes_order_idx" ON "_pages_v_blocks_latest_notes" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_latest_notes_parent_id_idx" ON "_pages_v_blocks_latest_notes" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_latest_notes_path_idx" ON "_pages_v_blocks_latest_notes" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_latest_notes_locales_locale_parent_id_unique" ON "_pages_v_blocks_latest_notes_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_latest_notes_locales_parent_id_idx" ON "_pages_v_blocks_latest_notes_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_rich_text_order_idx" ON "_pages_v_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_rich_text_parent_id_idx" ON "_pages_v_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_rich_text_path_idx" ON "_pages_v_blocks_rich_text" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_rich_text_locales_locale_parent_id_unique" ON "_pages_v_blocks_rich_text_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_rich_text_locales_parent_id_idx" ON "_pages_v_blocks_rich_text_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_cta_order_idx" ON "_pages_v_blocks_cta" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_cta_parent_id_idx" ON "_pages_v_blocks_cta" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_cta_path_idx" ON "_pages_v_blocks_cta" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_cta_locales_locale_parent_id_unique" ON "_pages_v_blocks_cta_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_cta_locales_parent_id_idx" ON "_pages_v_blocks_cta_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_faq_items_order_idx" ON "_pages_v_blocks_faq_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_faq_items_parent_id_idx" ON "_pages_v_blocks_faq_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_faq_items_locales_locale_parent_id_unique" ON "_pages_v_blocks_faq_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_faq_items_locales_parent_id_idx" ON "_pages_v_blocks_faq_items_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_faq_order_idx" ON "_pages_v_blocks_faq" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_faq_parent_id_idx" ON "_pages_v_blocks_faq" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_faq_path_idx" ON "_pages_v_blocks_faq" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_faq_locales_locale_parent_id_unique" ON "_pages_v_blocks_faq_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_faq_locales_parent_id_idx" ON "_pages_v_blocks_faq_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_gallery_images_order_idx" ON "_pages_v_blocks_gallery_images" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_gallery_images_parent_id_idx" ON "_pages_v_blocks_gallery_images" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_gallery_images_image_idx" ON "_pages_v_blocks_gallery_images" USING btree ("image_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_gallery_images_locales_locale_parent_id_uniq" ON "_pages_v_blocks_gallery_images_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_gallery_images_locales_parent_id_idx" ON "_pages_v_blocks_gallery_images_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_gallery_order_idx" ON "_pages_v_blocks_gallery" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_gallery_parent_id_idx" ON "_pages_v_blocks_gallery" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_gallery_path_idx" ON "_pages_v_blocks_gallery" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_gallery_locales_locale_parent_id_unique" ON "_pages_v_blocks_gallery_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_gallery_locales_parent_id_idx" ON "_pages_v_blocks_gallery_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_parent_idx" ON "_pages_v" USING btree ("parent_id");
  CREATE INDEX "_pages_v_version_seo_version_seo_og_image_idx" ON "_pages_v" USING btree ("version_seo_og_image_id");
  CREATE INDEX "_pages_v_version_version_slug_idx" ON "_pages_v" USING btree ("version_slug");
  CREATE INDEX "_pages_v_version_version_updated_at_idx" ON "_pages_v" USING btree ("version_updated_at");
  CREATE INDEX "_pages_v_version_version_created_at_idx" ON "_pages_v" USING btree ("version_created_at");
  CREATE INDEX "_pages_v_version_version__status_idx" ON "_pages_v" USING btree ("version__status");
  CREATE INDEX "_pages_v_created_at_idx" ON "_pages_v" USING btree ("created_at");
  CREATE INDEX "_pages_v_updated_at_idx" ON "_pages_v" USING btree ("updated_at");
  CREATE INDEX "_pages_v_snapshot_idx" ON "_pages_v" USING btree ("snapshot");
  CREATE INDEX "_pages_v_published_locale_idx" ON "_pages_v" USING btree ("published_locale");
  CREATE INDEX "_pages_v_latest_idx" ON "_pages_v" USING btree ("latest");
  CREATE INDEX "_pages_v_autosave_idx" ON "_pages_v" USING btree ("autosave");
  CREATE UNIQUE INDEX "_pages_v_locales_locale_parent_id_unique" ON "_pages_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_locales_parent_id_idx" ON "_pages_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_rels_order_idx" ON "_pages_v_rels" USING btree ("order");
  CREATE INDEX "_pages_v_rels_parent_idx" ON "_pages_v_rels" USING btree ("parent_id");
  CREATE INDEX "_pages_v_rels_path_idx" ON "_pages_v_rels" USING btree ("path");
  CREATE INDEX "_pages_v_rels_projects_id_idx" ON "_pages_v_rels" USING btree ("projects_id");
  CREATE INDEX "brand_logo_idx" ON "brand" USING btree ("logo_id");
  CREATE INDEX "brand_seo_seo_og_image_idx" ON "brand" USING btree ("seo_og_image_id");
  CREATE UNIQUE INDEX "brand_locales_locale_parent_id_unique" ON "brand_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "brand_locales_parent_id_idx" ON "brand_locales" USING btree ("_parent_id");
  CREATE INDEX "navigation_header_order_idx" ON "navigation_header" USING btree ("_order");
  CREATE INDEX "navigation_header_parent_id_idx" ON "navigation_header" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "navigation_header_locales_locale_parent_id_unique" ON "navigation_header_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "navigation_header_locales_parent_id_idx" ON "navigation_header_locales" USING btree ("_parent_id");
  CREATE INDEX "navigation_footer_order_idx" ON "navigation_footer" USING btree ("_order");
  CREATE INDEX "navigation_footer_parent_id_idx" ON "navigation_footer" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "navigation_footer_locales_locale_parent_id_unique" ON "navigation_footer_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "navigation_footer_locales_parent_id_idx" ON "navigation_footer_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "navigation_locales_locale_parent_id_unique" ON "navigation_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "navigation_locales_parent_id_idx" ON "navigation_locales" USING btree ("_parent_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("pages_id");`)
  // Шинэ хүснэгтүүдэд ч RLS, anon/authenticated эрхгүй.
  await lockdownPublicSchema({ db })
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_hero" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_hero_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_paths_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_paths_items_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_paths" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_paths_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_featured_projects" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_featured_projects_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_project_index" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_project_index_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_now_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_now_items_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_now" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_now_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_latest_notes" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_latest_notes_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_rich_text" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_rich_text_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_cta" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_cta_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_faq_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_faq_items_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_faq" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_faq_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_gallery_images" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_gallery_images_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_gallery" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_gallery_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_hero" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_hero_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_paths_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_paths_items_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_paths" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_paths_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_featured_projects" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_featured_projects_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_project_index" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_project_index_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_now_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_now_items_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_now" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_now_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_latest_notes" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_latest_notes_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_rich_text" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_rich_text_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_cta" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_cta_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_faq_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_faq_items_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_faq" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_faq_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_gallery_images" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_gallery_images_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_gallery" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_gallery_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "brand" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "brand_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "navigation_header" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "navigation_header_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "navigation_footer" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "navigation_footer_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "navigation" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "navigation_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_blocks_hero" CASCADE;
  DROP TABLE "pages_blocks_hero_locales" CASCADE;
  DROP TABLE "pages_blocks_paths_items" CASCADE;
  DROP TABLE "pages_blocks_paths_items_locales" CASCADE;
  DROP TABLE "pages_blocks_paths" CASCADE;
  DROP TABLE "pages_blocks_paths_locales" CASCADE;
  DROP TABLE "pages_blocks_featured_projects" CASCADE;
  DROP TABLE "pages_blocks_featured_projects_locales" CASCADE;
  DROP TABLE "pages_blocks_project_index" CASCADE;
  DROP TABLE "pages_blocks_project_index_locales" CASCADE;
  DROP TABLE "pages_blocks_now_items" CASCADE;
  DROP TABLE "pages_blocks_now_items_locales" CASCADE;
  DROP TABLE "pages_blocks_now" CASCADE;
  DROP TABLE "pages_blocks_now_locales" CASCADE;
  DROP TABLE "pages_blocks_latest_notes" CASCADE;
  DROP TABLE "pages_blocks_latest_notes_locales" CASCADE;
  DROP TABLE "pages_blocks_rich_text" CASCADE;
  DROP TABLE "pages_blocks_rich_text_locales" CASCADE;
  DROP TABLE "pages_blocks_cta" CASCADE;
  DROP TABLE "pages_blocks_cta_locales" CASCADE;
  DROP TABLE "pages_blocks_faq_items" CASCADE;
  DROP TABLE "pages_blocks_faq_items_locales" CASCADE;
  DROP TABLE "pages_blocks_faq" CASCADE;
  DROP TABLE "pages_blocks_faq_locales" CASCADE;
  DROP TABLE "pages_blocks_gallery_images" CASCADE;
  DROP TABLE "pages_blocks_gallery_images_locales" CASCADE;
  DROP TABLE "pages_blocks_gallery" CASCADE;
  DROP TABLE "pages_blocks_gallery_locales" CASCADE;
  DROP TABLE "pages" CASCADE;
  DROP TABLE "pages_locales" CASCADE;
  DROP TABLE "pages_rels" CASCADE;
  DROP TABLE "_pages_v_blocks_hero" CASCADE;
  DROP TABLE "_pages_v_blocks_hero_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_paths_items" CASCADE;
  DROP TABLE "_pages_v_blocks_paths_items_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_paths" CASCADE;
  DROP TABLE "_pages_v_blocks_paths_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_featured_projects" CASCADE;
  DROP TABLE "_pages_v_blocks_featured_projects_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_project_index" CASCADE;
  DROP TABLE "_pages_v_blocks_project_index_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_now_items" CASCADE;
  DROP TABLE "_pages_v_blocks_now_items_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_now" CASCADE;
  DROP TABLE "_pages_v_blocks_now_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_latest_notes" CASCADE;
  DROP TABLE "_pages_v_blocks_latest_notes_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_rich_text" CASCADE;
  DROP TABLE "_pages_v_blocks_rich_text_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_cta" CASCADE;
  DROP TABLE "_pages_v_blocks_cta_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_faq_items" CASCADE;
  DROP TABLE "_pages_v_blocks_faq_items_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_faq" CASCADE;
  DROP TABLE "_pages_v_blocks_faq_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_gallery_images" CASCADE;
  DROP TABLE "_pages_v_blocks_gallery_images_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_gallery" CASCADE;
  DROP TABLE "_pages_v_blocks_gallery_locales" CASCADE;
  DROP TABLE "_pages_v" CASCADE;
  DROP TABLE "_pages_v_locales" CASCADE;
  DROP TABLE "_pages_v_rels" CASCADE;
  DROP TABLE "brand" CASCADE;
  DROP TABLE "brand_locales" CASCADE;
  DROP TABLE "navigation_header" CASCADE;
  DROP TABLE "navigation_header_locales" CASCADE;
  DROP TABLE "navigation_footer" CASCADE;
  DROP TABLE "navigation_footer_locales" CASCADE;
  DROP TABLE "navigation" CASCADE;
  DROP TABLE "navigation_locales" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_pages_fk";
  
  DROP INDEX "payload_locked_documents_rels_pages_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "pages_id";
  DROP TYPE "public"."enum_pages_blocks_hero_settings_animation";
  DROP TYPE "public"."enum_pages_blocks_hero_settings_background";
  DROP TYPE "public"."enum_pages_blocks_paths_settings_animation";
  DROP TYPE "public"."enum_pages_blocks_paths_settings_background";
  DROP TYPE "public"."enum_pages_blocks_featured_projects_source";
  DROP TYPE "public"."enum_pages_blocks_featured_projects_settings_animation";
  DROP TYPE "public"."enum_pages_blocks_featured_projects_settings_background";
  DROP TYPE "public"."enum_pages_blocks_project_index_settings_animation";
  DROP TYPE "public"."enum_pages_blocks_project_index_settings_background";
  DROP TYPE "public"."enum_pages_blocks_now_settings_animation";
  DROP TYPE "public"."enum_pages_blocks_now_settings_background";
  DROP TYPE "public"."enum_pages_blocks_latest_notes_settings_animation";
  DROP TYPE "public"."enum_pages_blocks_latest_notes_settings_background";
  DROP TYPE "public"."enum_pages_blocks_rich_text_settings_animation";
  DROP TYPE "public"."enum_pages_blocks_rich_text_settings_background";
  DROP TYPE "public"."enum_pages_blocks_cta_settings_animation";
  DROP TYPE "public"."enum_pages_blocks_cta_settings_background";
  DROP TYPE "public"."enum_pages_blocks_faq_settings_animation";
  DROP TYPE "public"."enum_pages_blocks_faq_settings_background";
  DROP TYPE "public"."enum_pages_blocks_gallery_settings_animation";
  DROP TYPE "public"."enum_pages_blocks_gallery_settings_background";
  DROP TYPE "public"."enum_pages_status";
  DROP TYPE "public"."enum__pages_v_blocks_hero_settings_animation";
  DROP TYPE "public"."enum__pages_v_blocks_hero_settings_background";
  DROP TYPE "public"."enum__pages_v_blocks_paths_settings_animation";
  DROP TYPE "public"."enum__pages_v_blocks_paths_settings_background";
  DROP TYPE "public"."enum__pages_v_blocks_featured_projects_source";
  DROP TYPE "public"."enum__pages_v_blocks_featured_projects_settings_animation";
  DROP TYPE "public"."enum__pages_v_blocks_featured_projects_settings_background";
  DROP TYPE "public"."enum__pages_v_blocks_project_index_settings_animation";
  DROP TYPE "public"."enum__pages_v_blocks_project_index_settings_background";
  DROP TYPE "public"."enum__pages_v_blocks_now_settings_animation";
  DROP TYPE "public"."enum__pages_v_blocks_now_settings_background";
  DROP TYPE "public"."enum__pages_v_blocks_latest_notes_settings_animation";
  DROP TYPE "public"."enum__pages_v_blocks_latest_notes_settings_background";
  DROP TYPE "public"."enum__pages_v_blocks_rich_text_settings_animation";
  DROP TYPE "public"."enum__pages_v_blocks_rich_text_settings_background";
  DROP TYPE "public"."enum__pages_v_blocks_cta_settings_animation";
  DROP TYPE "public"."enum__pages_v_blocks_cta_settings_background";
  DROP TYPE "public"."enum__pages_v_blocks_faq_settings_animation";
  DROP TYPE "public"."enum__pages_v_blocks_faq_settings_background";
  DROP TYPE "public"."enum__pages_v_blocks_gallery_settings_animation";
  DROP TYPE "public"."enum__pages_v_blocks_gallery_settings_background";
  DROP TYPE "public"."enum__pages_v_version_status";
  DROP TYPE "public"."enum__pages_v_published_locale";`)
}
