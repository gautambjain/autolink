<?php

use Flarum\Database\Migration;
use Illuminate\Database\Schema\Blueprint;

// The schema builder adds the forum's configured table prefix automatically.
return Migration::createTable('autolink', function (Blueprint $table) {
    $table->increments('id');
    $table->string('keyword', 191);
    $table->string('link', 2048);
    $table->timestamp('created_at')->nullable();
});
