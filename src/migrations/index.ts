import * as migration_20261229_090748_initial from './20261229_090748_initial';
import * as migration_20261229_090900_lockdown_public_schema from './20261229_090900_lockdown_public_schema';
import * as migration_20261229_104022_pages_brand_navigation from './20261229_104022_pages_brand_navigation';
import * as migration_20261229_114205_roles_schedule_publish from './20261229_114205_roles_schedule_publish';
import * as migration_20261229_140306_inquiries_contact_form from './20261229_140306_inquiries_contact_form';
import * as migration_20261230_022333_case_brief from './20261230_022333_case_brief';
import * as migration_20261231_050250_page_stats from './20261231_050250_page_stats';
import * as migration_20261231_073906_publish_en from './20261231_073906_publish_en';
import * as migration_20261231_075125_cv_download from './20261231_075125_cv_download';
import * as migration_20261231_143000_result_source from './20261231_143000_result_source';

export const migrations = [
  {
    up: migration_20261229_090748_initial.up,
    down: migration_20261229_090748_initial.down,
    name: '20261229_090748_initial',
  },
  {
    up: migration_20261229_090900_lockdown_public_schema.up,
    down: migration_20261229_090900_lockdown_public_schema.down,
    name: '20261229_090900_lockdown_public_schema',
  },
  {
    up: migration_20261229_104022_pages_brand_navigation.up,
    down: migration_20261229_104022_pages_brand_navigation.down,
    name: '20261229_104022_pages_brand_navigation',
  },
  {
    up: migration_20261229_114205_roles_schedule_publish.up,
    down: migration_20261229_114205_roles_schedule_publish.down,
    name: '20261229_114205_roles_schedule_publish',
  },
  {
    up: migration_20261229_140306_inquiries_contact_form.up,
    down: migration_20261229_140306_inquiries_contact_form.down,
    name: '20261229_140306_inquiries_contact_form',
  },
  {
    up: migration_20261230_022333_case_brief.up,
    down: migration_20261230_022333_case_brief.down,
    name: '20261230_022333_case_brief',
  },
  {
    up: migration_20261231_050250_page_stats.up,
    down: migration_20261231_050250_page_stats.down,
    name: '20261231_050250_page_stats',
  },
  {
    up: migration_20261231_073906_publish_en.up,
    down: migration_20261231_073906_publish_en.down,
    name: '20261231_073906_publish_en',
  },
  {
    up: migration_20261231_075125_cv_download.up,
    down: migration_20261231_075125_cv_download.down,
    name: '20261231_075125_cv_download',
  },
  {
    up: migration_20261231_143000_result_source.up,
    down: migration_20261231_143000_result_source.down,
    name: '20261231_143000_result_source'
  },
];
